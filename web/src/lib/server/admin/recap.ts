import "server-only";
import type { LeaveType, ReviewStatus } from "@/types/admin";
import { punctuality } from "@/utils/punctuality";
import type { CurrentUser } from "../auth";
import { query } from "../db";
import { listHolidays } from "../holidays";
import { PICTURE } from "../pictures";
import { addDays, isDate, localDate, toLocal, workdays } from "../time";

/** Paling lama setahun sekali tarik, supaya halamannya tetap ringan. */
const MAX_DAYS = 366;

export type RecapDay = {
  /** Kosong kalau tidak ada absen di hari itu. */
  attendanceId: number | null;
  date: string;
  status: "present" | "late" | LeaveType | "absent";
  checkIn: string | null;
  checkOut: string | null;
  /** Menit dari jam masuk. Negatif berarti datang lebih awal. */
  late: number | null;
  leftEarly: number;
  worked: number | null;
  place: string | null;
  review: ReviewStatus | null;
};

export type RecapRange = {
  from: string;
  to: string;
  today: string;
  /** Hari pertama yang punya data absen. */
  since: string;
  /** Rentang yang diminta lebih dari setahun, jadi dipotong. */
  isCut: boolean;
};

/** Rentang tanggal dari alamat halaman. Bawaannya bulan ini. */
export async function readRange(
  user: CurrentUser,
  params: { dari?: unknown; sampai?: unknown },
): Promise<RecapRange> {
  const today = localDate(new Date(), user.timezone);
  const [{ first }] = await query<{ first: string | null }>(
    `SELECT MIN(a.work_date) AS first FROM attendances a
     JOIN employees e ON e.id = a.employee_id WHERE e.company_id = ?`,
    [user.companyId],
  );
  const since = first ?? today;
  const { dari, sampai } = params;
  let to = isDate(sampai) && sampai <= today ? sampai : today;
  let from = isDate(dari) && dari <= today ? dari : `${to.slice(0, 7)}-01`;
  if (from > to) [from, to] = [to, from];
  const earliest = addDays(to, 1 - MAX_DAYS);
  const isCut = from < earliest;
  return { from: isCut ? earliest : from, to, today, since, isCut };
}

type Employee = {
  id: number;
  name: string;
  picture: string | null;
  number: string;
  position: string;
  division: string;
  joined_on: string | null;
  created_at: Date;
  is_active: number;
};

/**
 * Rekap absen dari satu tanggal sampai tanggal lain. Tidak absen dihitung dari
 * hari kerja yang sudah lewat, sejak karyawan bergabung dan terdaftar.
 */
export async function attendanceRecap(
  user: CurrentUser,
  { from, to, today }: RecapRange,
  /** Hanya satu karyawan. */
  employeeId: number | null = null,
) {
  const only = [user.companyId, employeeId, employeeId];
  const [employees, attendances, leaves, holidays] = await Promise.all([
    query<Employee>(
      `SELECT e.id, e.name, ${PICTURE}, e.employee_number AS number,
              e.position, e.division, e.joined_on, e.created_at, e.is_active
       FROM employees e WHERE e.company_id = ? AND (? IS NULL OR e.id = ?)
       ORDER BY e.name, e.id`,
      only,
    ),
    listDays(user, from, to, employeeId),
    query<{
      employee_id: number;
      type: LeaveType;
      start_on: string;
      end_on: string;
    }>(
      `SELECT r.employee_id, r.type, r.start_on, r.end_on
       FROM leave_requests r
       JOIN employees e ON e.id = r.employee_id
       WHERE e.company_id = ? AND (? IS NULL OR e.id = ?)
         AND r.status = 'approved' AND r.start_on <= ? AND r.end_on >= ?`,
      [...only, to, from],
    ),
    listHolidays(user.companyId, from, to),
  ]);
  const workingDays = workdays(
    from,
    to,
    new Set(holidays.map((holiday) => holiday.date)),
  );
  const daysOf = Map.groupBy(attendances, (day) => day.employeeId);
  const leavesOf = Map.groupBy(leaves, (leave) => leave.employee_id);

  const rows = employees.flatMap((employee) => {
    const days = new Map<string, RecapDay>();
    const add = (date: string, status: RecapDay["status"]) =>
      days.set(date, {
        attendanceId: null,
        date,
        status,
        checkIn: null,
        checkOut: null,
        late: null,
        leftEarly: 0,
        worked: null,
        place: null,
        review: null,
      });

    if (employee.is_active) {
      const registered = localDate(employee.created_at, user.timezone);
      const start =
        employee.joined_on && employee.joined_on > registered
          ? employee.joined_on
          : registered;
      for (const date of workingDays) {
        // Hari ini belum selesai, jadi belum dihitung tidak absen.
        if (date >= start && date < today) add(date, "absent");
      }
    }
    for (const leave of leavesOf.get(employee.id) ?? []) {
      for (const date of workingDays) {
        if (date >= leave.start_on && date <= leave.end_on) {
          add(date, leave.type);
        }
      }
    }
    for (const { day } of daysOf.get(employee.id) ?? [])
      days.set(day.date, day);
    // Karyawan nonaktif hanya tampil kalau ada catatannya di rentang itu.
    if (!employee.is_active && days.size === 0) return [];
    return {
      id: employee.id,
      name: employee.name,
      picture: employee.picture,
      number: employee.number,
      position: employee.position,
      division: employee.division,
      isActive: Boolean(employee.is_active),
      ...countDays(
        [...days.values()].sort((a, b) => a.date.localeCompare(b.date)),
      ),
    };
  });
  return { from, to, workingDays: workingDays.length, holidays, rows };
}

export type Recap = Awaited<ReturnType<typeof attendanceRecap>>;
export type RecapRow = Recap["rows"][number];

function countDays(days: RecapDay[]) {
  const count = (status: RecapDay["status"]) =>
    days.filter((day) => day.status === status).length;
  const attended = days.filter((day) => day.attendanceId !== null);
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
  const arrivals = attended.flatMap(({ checkIn }) =>
    checkIn
      ? [Number(checkIn.slice(11, 13)) * 60 + Number(checkIn.slice(14, 16))]
      : [],
  );
  const annual = count("annual");
  const permit = count("permit");
  const sick = count("sick");
  return {
    present: attended.length,
    onTime: count("present"),
    late: count("late"),
    lateMinutes: sum(
      attended.map((day) =>
        day.status === "late" ? Math.max(1, day.late ?? 1) : 0,
      ),
    ),
    leftEarly: attended.filter((day) => day.leftEarly > 0).length,
    annual,
    permit,
    sick,
    leave: annual + permit + sick,
    absent: count("absent"),
    rejected: days.filter((day) => day.review === "rejected").length,
    /** Rata-rata jam datang, dalam menit sejak tengah malam. */
    arrival: arrivals.length ? sum(arrivals) / arrivals.length : null,
    worked: sum(attended.map((day) => day.worked ?? 0)),
    days,
  };
}

/** Semua absen di rentang itu, sudah dihitung terlambatnya. */
async function listDays(
  user: CurrentUser,
  from: string,
  to: string,
  employeeId: number | null,
) {
  const rows = await query<{
    id: number;
    employee_id: number;
    work_date: string;
    status: "present" | "late";
    work_start: string | null;
    work_end: string | null;
    in_at: Date | null;
    out_at: Date | null;
    office: string | null;
    outside_type: "field" | "home" | null;
    outside_place: string | null;
    pending: number;
    rejected: number;
  }>(
    `SELECT a.id, a.employee_id, a.work_date, a.status, a.work_start,
            a.work_end, i.taken_at AS in_at, o.taken_at AS out_at,
            f.name AS office,
            COALESCE(i.outside_type, o.outside_type) AS outside_type,
            COALESCE(i.outside_place, o.outside_place) AS outside_place,
            (COALESCE(i.review_status = 'pending', 0)
              OR COALESCE(o.review_status = 'pending', 0)) AS pending,
            (COALESCE(i.review_status = 'rejected', 0)
              OR COALESCE(o.review_status = 'rejected', 0)) AS rejected
     FROM attendances a
     JOIN employees e ON e.id = a.employee_id
     LEFT JOIN attendance_logs i ON i.attendance_id = a.id AND i.type = 'in'
     LEFT JOIN attendance_logs o ON o.attendance_id = a.id AND o.type = 'out'
     LEFT JOIN offices f ON f.id = i.office_id
     WHERE e.company_id = ? AND (? IS NULL OR e.id = ?)
       AND a.work_date BETWEEN ? AND ?`,
    [user.companyId, employeeId, employeeId, from, to],
  );
  const toTime = clockIn(user.timezone);
  return rows.map((row) => {
    const checkIn = row.in_at && toTime(row.in_at);
    const checkOut = row.out_at && toTime(row.out_at);
    const { late, leftEarly, worked } = punctuality({
      checkIn,
      checkOut,
      workStart: row.work_start ?? user.workStart,
      workEnd: row.work_end ?? user.workEnd,
    });
    const day: RecapDay = {
      attendanceId: row.id,
      date: row.work_date,
      status: row.status,
      checkIn,
      checkOut,
      late,
      leftEarly,
      worked,
      place:
        row.outside_type === null
          ? row.office
          : (row.outside_place ??
            (row.outside_type === "home" ? "Rumah" : "Luar kantor")),
      review:
        row.outside_type === null
          ? null
          : row.pending
            ? "pending"
            : row.rejected
              ? "rejected"
              : "approved",
    };
    return { employeeId: row.employee_id, day };
  });
}

/**
 * Seperti `toLocal`, tapi jauh lebih cepat untuk ribuan jam. Selisih zona
 * waktunya cukup dihitung sekali untuk setiap jam UTC.
 */
function clockIn(timeZone: string) {
  const HOUR = 3_600_000;
  const offsets = new Map<number, number>();
  return (date: Date) => {
    const hour = Math.floor(date.getTime() / HOUR) * HOUR;
    let offset = offsets.get(hour);
    if (offset === undefined) {
      offset = Date.parse(`${toLocal(new Date(hour), timeZone)}Z`) - hour;
      offsets.set(hour, offset);
    }
    return new Date(date.getTime() + offset).toISOString().slice(0, 19);
  };
}
