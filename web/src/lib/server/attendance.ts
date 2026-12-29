import "server-only";
import { ApiError, invalid } from "./api";
import type { CurrentUser } from "./auth";
import { execute, isDuplicate, query, transaction } from "./db";
import { listHolidays } from "./holidays";
import { addDays, localDate, toLocal, workdays } from "./time";
import { removeUpload, saveUpload } from "./uploads";

/** Lama selfie boleh dipakai sejak diambil sampai diterima server. */
const MAX_PHOTO_AGE_SECONDS = 10 * 60;

export type Point = { latitude: number; longitude: number };

type Office = Point & { id: number; name: string; radius_m: number };

type Outside = {
  type: "field" | "home";
  place: string | null;
  note: string;
};

type Log = {
  work_date: string;
  type: "in" | "out";
  taken_at: Date;
  outside_type: Outside["type"] | null;
  outside_place: string | null;
  outside_note: string | null;
  review_status: "not_needed" | "pending" | "approved" | "rejected";
};

function distance(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Kantor milik karyawan, atau kantor terdekat kalau belum ditentukan. */
async function nearestOffice(user: CurrentUser, point: Point) {
  const offices = await query<Office>(
    `SELECT id, name, latitude, longitude, radius_m FROM offices
     WHERE company_id = ? AND is_active AND (? IS NULL OR id = ?)`,
    [user.companyId, user.officeId, user.officeId],
  );
  const [nearest] = offices
    .map((office) => ({ office, meters: Math.round(distance(office, point)) }))
    .sort((a, b) => a.meters - b.meters);
  return nearest;
}

export async function checkLocation(user: CurrentUser, point: Point) {
  const nearest = await nearestOffice(user, point);
  if (!nearest) {
    throw new ApiError(
      409,
      "no_office",
      "Titik kantor belum diatur. Hubungi HR.",
    );
  }
  return {
    office: nearest.office.name,
    latitude: nearest.office.latitude,
    longitude: nearest.office.longitude,
    distance: nearest.meters,
    radius: nearest.office.radius_m,
    isInside: nearest.meters <= nearest.office.radius_m,
  };
}

export async function submitAttendance(
  user: CurrentUser,
  input: Point & {
    type: "in" | "out";
    accuracy: number;
    photoAge: number;
    photo: File;
    outside: Outside | null;
  },
) {
  if (input.photoAge > MAX_PHOTO_AGE_SECONDS) {
    throw invalid("Waktu absen habis. Ulangi dari awal, ya.", "expired");
  }
  const nearest = await nearestOffice(user, input);
  if (input.outside) {
    if (!user.canWorkOutside) {
      throw new ApiError(
        403,
        "outside_not_allowed",
        "Absen luar kantor belum diizinkan untukmu.",
      );
    }
  } else if (!nearest || nearest.meters > nearest.office.radius_m) {
    throw invalid("Kamu di luar area kantor.", "outside_area");
  }

  const receivedAt = new Date();
  // Jam absen mengikuti saat selfie diambil. Umur selfie dibatasi di atas dan
  // received_at tetap disimpan, jadi HR bisa membandingkan keduanya.
  const takenAt = new Date(receivedAt.getTime() - input.photoAge * 1000);
  const local = toLocal(takenAt, user.timezone);
  const workDate = local.slice(0, 10);
  const photoPath = await saveUpload(input.photo, "selfie");
  try {
    await transaction(async (db) => {
      let attendanceId: number;
      if (input.type === "in") {
        // Menit yang sama dengan jam masuk masih dihitung tepat waktu.
        const late = local.slice(11, 16) > user.workStart.slice(0, 5);
        attendanceId = (
          await execute(
            `INSERT INTO attendances
               (employee_id, work_date, status, work_start, work_end)
             VALUES (?, ?, ?, ?, ?)`,
            [
              user.employeeId,
              workDate,
              late ? "late" : "present",
              user.workStart,
              user.workEnd,
            ],
            db,
          )
        ).insertId;
      } else {
        const [today] = await query<{ id: number }>(
          "SELECT id FROM attendances WHERE employee_id = ? AND work_date = ?",
          [user.employeeId, workDate],
          db,
        );
        if (!today) {
          throw new ApiError(
            409,
            "not_checked_in",
            "Kamu belum absen masuk hari ini.",
          );
        }
        attendanceId = today.id;
      }
      await execute(
        `INSERT INTO attendance_logs
           (attendance_id, type, taken_at, received_at, latitude, longitude,
            accuracy_m, office_id, distance_m, photo_path, outside_type,
            outside_place, outside_note, review_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          attendanceId,
          input.type,
          takenAt,
          receivedAt,
          input.latitude,
          input.longitude,
          input.accuracy,
          nearest?.office.id ?? null,
          nearest?.meters ?? null,
          photoPath,
          input.outside?.type ?? null,
          input.outside?.place ?? null,
          input.outside?.note ?? null,
          input.outside ? "pending" : "not_needed",
        ],
        db,
      );
    });
  } catch (error) {
    await removeUpload(photoPath);
    if (isDuplicate(error)) {
      throw new ApiError(
        409,
        "already_recorded",
        `Kamu sudah absen ${input.type === "in" ? "masuk" : "pulang"} hari ini.`,
      );
    }
    throw error;
  }
  return monthlyAttendance(user);
}

/** Riwayat bulan berjalan sampai hari ini, dari yang terbaru. */
export async function monthlyAttendance(user: CurrentUser) {
  const today = localDate(new Date(), user.timezone);
  const first = `${today.slice(0, 8)}01`;
  const [logs, holidays, leaves] = await Promise.all([
    query<Log>(
      `SELECT a.work_date, l.type, l.taken_at, l.outside_type,
              l.outside_place, l.outside_note, l.review_status
       FROM attendances a
       JOIN attendance_logs l ON l.attendance_id = a.id
       WHERE a.employee_id = ? AND a.work_date BETWEEN ? AND ?`,
      [user.employeeId, first, today],
    ),
    listHolidays(user.companyId, first, today),
    query<{ type: string; start_on: string; end_on: string }>(
      `SELECT type, start_on, end_on FROM leave_requests
       WHERE employee_id = ? AND status = 'approved'
         AND start_on <= ? AND end_on >= ?`,
      [user.employeeId, today, first],
    ),
  ]);

  const records = new Map<string, object>();
  const holidayDates = new Set(holidays.map((holiday) => holiday.date));
  for (const leave of leaves) {
    const start = leave.start_on > first ? leave.start_on : first;
    const end = leave.end_on < today ? leave.end_on : today;
    for (const date of workdays(start, end, holidayDates)) {
      records.set(date, { date, status: "permit", leaveType: leave.type });
    }
  }
  for (const { date, name } of holidays) {
    records.set(date, { date, status: "holiday", note: name });
  }
  for (let date = first; date <= today; date = addDays(date, 1)) {
    const day = logs.filter((log) => log.work_date === date);
    if (day.length === 0) continue;
    const time = (type: Log["type"]) => {
      const log = day.find((entry) => entry.type === type);
      return log ? toLocal(log.taken_at, user.timezone) : null;
    };
    records.set(date, {
      date,
      // Terlambat atau tidak hanya dilihat HR di web admin.
      status: "present",
      checkIn: time("in"),
      checkOut: time("out"),
      outside: outsideOf(day),
    });
  }
  return {
    records: [...records.values()].sort((a, b) =>
      (a as { date: string }).date < (b as { date: string }).date ? 1 : -1,
    ),
  };
}

function outsideOf(day: Log[]) {
  const outside = day.filter((log) => log.outside_type !== null);
  // Keterangan absen pulang lebih baru daripada absen masuk.
  const latest = outside.find((log) => log.type === "out") ?? outside[0];
  if (!latest) return null;
  const review = (["rejected", "pending"] as const).find((status) =>
    outside.some((log) => log.review_status === status),
  );
  return {
    type: latest.outside_type,
    place: latest.outside_place,
    note: latest.outside_note,
    review: review ?? "approved",
  };
}
