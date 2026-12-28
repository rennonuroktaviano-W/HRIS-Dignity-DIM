import "server-only";
import type { CurrentUser } from "../auth";
import { query } from "../db";
import { listHolidays } from "../holidays";
import { addDays, toLocal } from "../time";
import { listAnnouncements } from "./announcements";
import { attendanceOn } from "./attendance";
import { pendingCounts } from "./review";

/** Isi dashboard HR: absen hari ini, minggu lalu, dan yang perlu diperiksa. */
export async function dashboard(user: CurrentUser) {
  const now = toLocal(new Date(), user.timezone);
  const today = now.slice(0, 10);
  const [day, pending, week, { announcements }] = await Promise.all([
    attendanceOn(user, today),
    pendingCounts(user),
    lastWeek(user, today),
    listAnnouncements(user, 1),
  ]);
  return {
    now,
    today,
    day,
    pending,
    week,
    announcement:
      announcements.find(({ status }) => status === "published") ?? null,
  };
}

/** Jumlah yang absen dari Senin sampai Jumat minggu lalu. */
async function lastWeek(user: CurrentUser, today: string) {
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const monday = addDays(today, -weekday - 7);
  const friday = addDays(monday, 4);
  const [rows, holidays] = await Promise.all([
    query<{ date: string; total: number }>(
      `SELECT a.work_date AS date, COUNT(*) AS total FROM attendances a
       JOIN employees e ON e.id = a.employee_id
       WHERE e.company_id = ? AND a.work_date BETWEEN ? AND ?
       GROUP BY a.work_date`,
      [user.companyId, monday, friday],
    ),
    listHolidays(user.companyId, monday, friday),
  ]);
  return Array.from({ length: 5 }, (_, index) => {
    const date = addDays(monday, index);
    return {
      date,
      present: rows.find((row) => row.date === date)?.total ?? 0,
      holiday: holidays.find((row) => row.date === date)?.name ?? null,
    };
  });
}
