import "server-only";
import type { AttendanceProof, LeaveType, ReviewStatus } from "@/types/admin";
import { longDate } from "@/utils/format";
import { punctuality } from "@/utils/punctuality";
import { ApiError } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
import { listHolidays } from "../holidays";
import { decided, notify, withNote } from "../notifications";
import { PICTURE } from "../pictures";
import { isDate, isWeekend, localDate, toLocal } from "../time";
import { readDecision } from "./review";

const PAGE_SIZE = 50;

export const DAY_STATUSES = ["present", "late", "leave", "absent"] as const;
export type DayStatus = (typeof DAY_STATUSES)[number];

type DayRow = {
  id: number;
  name: string;
  picture: string | null;
  position: string;
  attendance_id: number | null;
  status: "present" | "late" | null;
  work_date: string | null;
  work_start: string | null;
  work_end: string | null;
  leave_type: LeaveType | null;
  in_id: number | null;
  in_at: Date | null;
  in_place: string | null;
  out_at: Date | null;
  outside_type: "field" | "home" | null;
  pending: number | null;
  rejected: number | null;
};

// Dipakai oleh daftar harian dan daftar yang perlu diperiksa.
const DAY_COLUMNS = `
  e.id, e.name, ${PICTURE}, e.position, a.id AS attendance_id, a.status, a.work_date,
  a.work_start, a.work_end, i.id AS in_id, i.taken_at AS in_at, io.name AS in_place, o.taken_at AS out_at,
  COALESCE(i.outside_type, o.outside_type) AS outside_type,
  (COALESCE(i.review_status = 'pending', 0)
    OR COALESCE(o.review_status = 'pending', 0)) AS pending,
  (COALESCE(i.review_status = 'rejected', 0)
    OR COALESCE(o.review_status = 'rejected', 0)) AS rejected`;
const DAY_JOINS = `
  LEFT JOIN attendance_logs i ON i.attendance_id = a.id AND i.type = 'in'
  LEFT JOIN attendance_logs o ON o.attendance_id = a.id AND o.type = 'out'
  LEFT JOIN offices io ON io.id = i.office_id`;

function toRow(user: CurrentUser, row: DayRow) {
  const review: ReviewStatus | null = !row.outside_type
    ? null
    : row.pending
      ? "pending"
      : row.rejected
        ? "rejected"
        : "approved";
  const checkIn = row.in_at && toLocal(row.in_at, user.timezone);
  const checkOut = row.out_at && toLocal(row.out_at, user.timezone);
  const { late, leftEarly } = punctuality({
    checkIn,
    checkOut,
    workStart: row.work_start ?? user.workStart,
    workEnd: row.work_end ?? user.workEnd,
  });
  const status: DayStatus = row.status ?? (row.leave_type ? "leave" : "absent");
  return {
    employeeId: row.id,
    name: row.name,
    picture: row.picture,
    position: row.position,
    attendanceId: row.attendance_id,
    date: row.work_date,
    status,
    leaveType: row.leave_type,
    photoId: row.in_id,
    checkIn,
    checkOut,
    late,
    leftEarly,
    office: row.in_place,
    outsideType: row.outside_type,
    review,
  };
}

export type AttendanceRow = ReturnType<typeof toRow>;

/** Semua karyawan pada satu tanggal, termasuk yang belum absen. */
export async function attendanceOn(user: CurrentUser, date: string) {
  const [rows, [holiday]] = await Promise.all([
    query<DayRow>(
      `SELECT ${DAY_COLUMNS},
              (SELECT r.type FROM leave_requests r
               WHERE r.employee_id = e.id AND r.status = 'approved'
                 AND r.start_on <= ? AND r.end_on >= ? LIMIT 1) AS leave_type
       FROM employees e
       LEFT JOIN attendances a ON a.employee_id = e.id AND a.work_date = ?
       ${DAY_JOINS}
       WHERE e.company_id = ? AND (e.is_active OR a.id IS NOT NULL)
       ORDER BY i.taken_at IS NULL, i.taken_at DESC, e.name`,
      [date, date, date, user.companyId],
    ),
    listHolidays(user.companyId, date, date),
  ]);
  const everyone = rows.map((row) => toRow(user, row));
  const counts = Object.fromEntries(
    DAY_STATUSES.map((status) => [
      status,
      everyone.filter((row) => row.status === status).length,
    ]),
  ) as Record<DayStatus, number>;
  return {
    everyone,
    counts,
    dayOff: holiday?.name ?? (isWeekend(date) ? "Akhir pekan" : null),
  };
}

/** Daftar satu tanggal dengan saringan dan halaman. */
export async function dailyAttendance(
  user: CurrentUser,
  filter: { date: unknown; search: string; status: unknown; page: number },
) {
  const today = localDate(new Date(), user.timezone);
  const date =
    isDate(filter.date) && filter.date <= today ? filter.date : today;
  const { everyone, counts, dayOff } = await attendanceOn(user, date);

  const status = DAY_STATUSES.find((value) => value === filter.status) ?? null;
  const search = filter.search.toLowerCase();
  const matches = everyone.filter(
    (row) =>
      (!status || row.status === status) &&
      row.name.toLowerCase().includes(search),
  );
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(filter.page) || 1), pages);
  return {
    date,
    today,
    dayOff,
    counts,
    status,
    page,
    pages,
    total: matches.length,
    rows: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  };
}

/** Absen luar yang belum diputuskan, dari semua tanggal. */
export async function pendingAttendance(user: CurrentUser) {
  const rows = await query<DayRow>(
    `SELECT ${DAY_COLUMNS}, NULL AS leave_type
     FROM attendances a
     JOIN employees e ON e.id = a.employee_id AND e.company_id = ?
     ${DAY_JOINS}
     WHERE i.review_status = 'pending' OR o.review_status = 'pending'
     ORDER BY a.work_date, i.taken_at LIMIT 100`,
    [user.companyId],
  );
  return rows.map((row) => toRow(user, row));
}

export async function findAttendance(user: CurrentUser, id: number) {
  const [day] = await query<{
    id: number;
    work_date: string;
    status: "present" | "late";
    work_start: string | null;
    work_end: string | null;
    employee_id: number;
    name: string;
    picture: string | null;
    number: string;
    position: string;
    division: string;
  }>(
    `SELECT a.id, a.work_date, a.status, a.work_start, a.work_end,
            e.id AS employee_id, e.name,
            ${PICTURE}, e.employee_number AS number, e.position, e.division
     FROM attendances a JOIN employees e ON e.id = a.employee_id
     WHERE a.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (!day) return null;
  const logs = await query<{
    id: number;
    type: "in" | "out";
    taken_at: Date;
    received_at: Date;
    latitude: number;
    longitude: number;
    accuracy_m: number;
    distance_m: number | null;
    office: string | null;
    office_latitude: number;
    office_longitude: number;
    radius_m: number;
    outside_type: "field" | "home" | null;
    outside_place: string | null;
    outside_note: string | null;
    review_status: ReviewStatus | "not_needed";
    reviewer: string | null;
    reviewed_at: Date | null;
    review_note: string | null;
  }>(
    `SELECT l.id, l.type, l.taken_at, l.received_at, l.latitude, l.longitude,
            l.accuracy_m, l.distance_m, o.name AS office,
            o.latitude AS office_latitude, o.longitude AS office_longitude,
            o.radius_m, l.outside_type, l.outside_place, l.outside_note,
            l.review_status, COALESCE(ue.name, u.login_name) AS reviewer, l.reviewed_at,
            l.review_note
     FROM attendance_logs l
     LEFT JOIN offices o ON o.id = l.office_id
     LEFT JOIN users u ON u.id = l.reviewed_by
     LEFT JOIN employees ue ON ue.id = u.employee_id
     WHERE l.attendance_id = ? ORDER BY l.type`,
    [id],
  );
  const time = (date: Date) => toLocal(date, user.timezone);
  const takenAt = (type: "in" | "out") => {
    const log = logs.find((entry) => entry.type === type);
    return log ? time(log.taken_at) : null;
  };
  const checkIn = takenAt("in");
  const checkOut = takenAt("out");
  return {
    id: day.id,
    date: day.work_date,
    status: day.status,
    checkIn,
    checkOut,
    punctuality: punctuality({
      checkIn,
      checkOut,
      workStart: day.work_start ?? user.workStart,
      workEnd: day.work_end ?? user.workEnd,
    }),
    employee: {
      id: day.employee_id,
      name: day.name,
      picture: day.picture,
      number: day.number,
      position: day.position,
      division: day.division,
    },
    proofs: logs.map((log): AttendanceProof => ({
      id: log.id,
      type: log.type,
      takenAt: time(log.taken_at),
      receivedAt: time(log.received_at),
      latitude: log.latitude,
      longitude: log.longitude,
      accuracy: log.accuracy_m,
      distance: log.distance_m,
      office:
        log.office === null
          ? null
          : {
              name: log.office,
              latitude: log.office_latitude,
              longitude: log.office_longitude,
              radius: log.radius_m,
            },
      outside:
        log.outside_type === null || log.review_status === "not_needed"
          ? null
          : {
              type: log.outside_type,
              place: log.outside_place,
              note: log.outside_note ?? "",
              review: log.review_status,
              reviewer: log.reviewer,
              reviewedAt: log.reviewed_at && time(log.reviewed_at),
              reviewNote: log.review_note,
            },
    })),
  };
}

export async function selfiePath(user: CurrentUser, proofId: number) {
  const [row] = await query<{ path: string }>(
    `SELECT l.photo_path AS path FROM attendance_logs l
     JOIN attendances a ON a.id = l.attendance_id
     JOIN employees e ON e.id = a.employee_id
     WHERE l.id = ? AND e.company_id = ?`,
    [proofId, user.companyId],
  );
  return row?.path ?? null;
}

export async function reviewAttendance(
  user: CurrentUser,
  proofId: number,
  value: unknown,
  noteInput: unknown,
) {
  const { decision, note } = readDecision(value, noteInput);
  const { affectedRows } = await execute(
    `UPDATE attendance_logs l
     JOIN attendances a ON a.id = l.attendance_id
     JOIN employees e ON e.id = a.employee_id
     SET l.review_status = ?, l.reviewed_by = ?, l.reviewed_at = ?,
         l.review_note = ?
     WHERE l.id = ? AND e.company_id = ? AND l.review_status = 'pending'`,
    [decision, user.userId, new Date(), note, proofId, user.companyId],
  );
  if (affectedRows === 0) {
    throw new ApiError(409, "reviewed", "Absen ini sudah diputuskan.");
  }
  const [day] = await query<{
    id: number;
    employee_id: number;
    work_date: string;
    type: "in" | "out";
  }>(
    `SELECT a.id, a.employee_id, a.work_date, l.type
     FROM attendance_logs l JOIN attendances a ON a.id = l.attendance_id
     WHERE l.id = ?`,
    [proofId],
  );
  await notify(
    { employeeId: day.employee_id },
    {
      type: "attendance",
      targetId: day.id,
      title: `Absen luar ${decided(decision)}`,
      body: withNote(
        `Absen ${day.type === "in" ? "masuk" : "pulang"} ${longDate(day.work_date)}`,
        note,
      ),
    },
  );
}
