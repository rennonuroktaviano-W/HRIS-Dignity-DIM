import "server-only";
import type { LeaveType, ReviewStatus } from "@/types/admin";
import type { CurrentUser } from "../auth";
import { query } from "../db";
import { listHolidays } from "../holidays";
import { addDays, localDate, toLocal, workdays } from "../time";

const MONTHS = 12;

/** Bulan ini dan sebelas bulan sebelumnya, yang terbaru lebih dulu. */
function recentMonths(today: string): string[] {
  const [year, month] = today.split("-").map(Number);
  return Array.from({ length: MONTHS }, (_, index) =>
    new Date(Date.UTC(year, month - 1 - index, 1)).toISOString().slice(0, 7),
  );
}

export type RecapDay = {
  date: string;
  status: "present" | "late" | LeaveType | "absent";
  checkIn: string | null;
  checkOut: string | null;
  place: string | null;
  review: ReviewStatus | null;
};

/**
 * Rekap satu bulan sampai hari ini. Tidak absen dihitung dari hari kerja yang
 * sudah lewat, sejak karyawan bergabung dan terdaftar di Dignity.
 */
export async function monthlyRecap(user: CurrentUser, monthInput: unknown) {
  const today = localDate(new Date(), user.timezone);
  const months = recentMonths(today);
  const month = months.find((value) => value === monthInput) ?? months[0];
  const first = `${month}-01`;
  const nextMonth = `${addDays(first, 31).slice(0, 7)}-01`;
  const lastDay = addDays(nextMonth, -1);
  const until = lastDay < today ? lastDay : today;

  const [employees, attendances, leaves, holidays] = await Promise.all([
    query<{
      id: number;
      name: string;
      number: string;
      division: string;
      joined_on: string | null;
      created_at: Date;
      is_active: number;
    }>(
      `SELECT id, name, employee_number AS number, division, joined_on,
              created_at, is_active
       FROM employees WHERE company_id = ? ORDER BY name`,
      [user.companyId],
    ),
    query<{
      employee_id: number;
      work_date: string;
      status: "present" | "late";
      in_at: Date | null;
      out_at: Date | null;
      office: string | null;
      outside_type: "field" | "home" | null;
      outside_place: string | null;
      pending: number;
      rejected: number;
    }>(
      `SELECT a.employee_id, a.work_date, a.status, i.taken_at AS in_at,
              o.taken_at AS out_at, f.name AS office,
              COALESCE(i.outside_type, o.outside_type) AS outside_type,
              COALESCE(i.outside_place, o.outside_place) AS outside_place,
              (COALESCE(i.review_status = 'pending', 0)
                OR COALESCE(o.review_status = 'pending', 0)) AS pending,
              (COALESCE(i.review_status = 'rejected', 0)
                OR COALESCE(o.review_status = 'rejected', 0)) AS rejected
       FROM attendances a
       JOIN employees e ON e.id = a.employee_id AND e.company_id = ?
       LEFT JOIN attendance_logs i ON i.attendance_id = a.id AND i.type = 'in'
       LEFT JOIN attendance_logs o ON o.attendance_id = a.id AND o.type = 'out'
       LEFT JOIN offices f ON f.id = i.office_id
       WHERE a.work_date BETWEEN ? AND ?`,
      [user.companyId, first, until],
    ),
    query<{
      employee_id: number;
      type: LeaveType;
      start_on: string;
      end_on: string;
    }>(
      `SELECT r.employee_id, r.type, r.start_on, r.end_on
       FROM leave_requests r
       JOIN employees e ON e.id = r.employee_id AND e.company_id = ?
       WHERE r.status = 'approved' AND r.start_on <= ? AND r.end_on >= ?`,
      [user.companyId, until, first],
    ),
    listHolidays(user.companyId, first, until),
  ]);
  const workingDays = workdays(
    first,
    until,
    new Set(holidays.map((holiday) => holiday.date)),
  );

  const rows = employees.flatMap((employee) => {
    const days = new Map<string, RecapDay>();
    const add = (date: string, status: RecapDay["status"]) =>
      days.set(date, {
        date,
        status,
        checkIn: null,
        checkOut: null,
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
    for (const leave of leaves) {
      if (leave.employee_id !== employee.id) continue;
      for (const date of workingDays) {
        if (date >= leave.start_on && date <= leave.end_on) {
          add(date, leave.type);
        }
      }
    }
    for (const day of attendances) {
      if (day.employee_id !== employee.id) continue;
      days.set(day.work_date, {
        date: day.work_date,
        status: day.status,
        checkIn: day.in_at && toLocal(day.in_at, user.timezone),
        checkOut: day.out_at && toLocal(day.out_at, user.timezone),
        place:
          day.outside_type === null
            ? day.office
            : (day.outside_place ??
              (day.outside_type === "home" ? "Rumah" : "Luar kantor")),
        review:
          day.outside_type === null
            ? null
            : day.pending
              ? "pending"
              : day.rejected
                ? "rejected"
                : "approved",
      });
    }
    // Karyawan nonaktif hanya tampil kalau ada catatannya di bulan itu.
    if (!employee.is_active && days.size === 0) return [];

    const list = [...days.values()].sort((a, b) =>
      a.date.localeCompare(b.date),
    );
    const count = (status: RecapDay["status"]) =>
      list.filter((day) => day.status === status).length;
    return {
      id: employee.id,
      name: employee.name,
      number: employee.number,
      division: employee.division,
      isActive: Boolean(employee.is_active),
      present: count("present") + count("late"),
      late: count("late"),
      annual: count("annual"),
      permit: count("permit"),
      sick: count("sick"),
      absent: count("absent"),
      rejected: list.filter((day) => day.review === "rejected").length,
      days: list,
    };
  });

  return { month, months, until, workingDays: workingDays.length, rows };
}

export type Recap = Awaited<ReturnType<typeof monthlyRecap>>;
