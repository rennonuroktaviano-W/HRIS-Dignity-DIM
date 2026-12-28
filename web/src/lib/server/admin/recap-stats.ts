import "server-only";
import { longDate, longMonth, shortDate } from "@/utils/format";
import { addDays } from "../time";
import type { Recap, RecapDay, RecapRow } from "./recap";

/** Jumlah hari karyawan menurut keadaannya. */
export type DayCounts = {
  onTime: number;
  late: number;
  leave: number;
  absent: number;
};

export type TrendBar = DayCounts & {
  key: string;
  /** Tulisan pendek di bawah batang. */
  label: string;
  title: string;
};

const MAX_DAILY = 31;
const MAX_WEEKLY = 124;
const BIN = 15;
/** Kelompok paling awal dan paling akhir menampung yang lebih jauh lagi. */
const FIRST_BIN = -6;
const LAST_BIN = 7;

const kindOf = (day: RecapDay): keyof DayCounts =>
  day.status === "present"
    ? "onTime"
    : day.status === "late" || day.status === "absent"
      ? day.status
      : "leave";

const percent = (part: number, whole: number) =>
  whole === 0 ? null : Math.round((part / whole) * 100);

/** Angka, grafik, dan peringkat dari rekap yang sudah dihitung. */
export function recapStats(recap: Recap) {
  const { rows } = recap;
  const sum = (
    key:
      | "onTime"
      | "late"
      | "leave"
      | "absent"
      | "present"
      | "lateMinutes"
      | "leftEarly",
  ) => rows.reduce((total, row) => total + row[key], 0);
  const totals = {
    onTime: sum("onTime"),
    late: sum("late"),
    leave: sum("leave"),
    absent: sum("absent"),
  };
  const present = sum("present");
  const arrivals = rows.filter((row) => row.arrival !== null);
  return {
    totals,
    present,
    lateMinutes: sum("lateMinutes"),
    leftEarly: sum("leftEarly"),
    /** Dari hari yang seharusnya masuk, tanpa cuti, izin, dan sakit. */
    attendanceRate: percent(present, present + totals.absent),
    onTimeRate: percent(totals.onTime, present),
    arrival: present
      ? arrivals.reduce((all, row) => all + row.arrival! * row.present, 0) /
        arrivals.reduce((all, row) => all + row.present, 0)
      : null,
    ...trendOf(recap),
    arrivals: arrivalBins(rows),
    divisions: divisionsOf(rows),
    diligent: mostDiligent(rows),
    oftenLate: rows
      .filter((row) => row.late > 0)
      .sort((a, b) => b.late - a.late || b.lateMinutes - a.lateMinutes),
  };
}

export type RecapStats = ReturnType<typeof recapStats>;

/**
 * Hari tepat waktu terbanyak lebih dulu. Kalau sama, yang paling jarang tidak
 * absen, paling sedikit terlambat, lalu yang datang paling pagi.
 */
function mostDiligent(rows: RecapRow[]) {
  return rows
    .filter((row) => row.isActive && row.onTime > 0)
    .sort(
      (a, b) =>
        b.onTime - a.onTime ||
        a.absent - b.absent ||
        a.lateMinutes - b.lateMinutes ||
        (a.arrival ?? 0) - (b.arrival ?? 0),
    );
}

/** Batang per hari, per minggu, atau per bulan, tergantung panjang rentangnya. */
function trendOf({ from, to, rows }: Recap): {
  trend: TrendBar[];
  trendUnit: "hari" | "minggu" | "bulan";
} {
  const length = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
  const trendUnit =
    length <= MAX_DAILY ? "hari" : length <= MAX_WEEKLY ? "minggu" : "bulan";
  const keyOf = (date: string) => {
    if (trendUnit === "hari") return date;
    if (trendUnit === "bulan") return date.slice(0, 7);
    const weekday = (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
    return addDays(date, -weekday);
  };
  const bars = new Map<string, TrendBar>();
  for (const row of rows) {
    for (const day of row.days) {
      const key = keyOf(day.date);
      let bar = bars.get(key);
      if (!bar) {
        bar = {
          key,
          ...{
            hari: {
              label: String(Number(key.slice(8))),
              title: longDate(key, true),
            },
            minggu: { label: shortDate(key), title: `Minggu ${longDate(key)}` },
            bulan: {
              label: longMonth(key.slice(0, 7)).slice(0, 3),
              title: longMonth(key.slice(0, 7)),
            },
          }[trendUnit],
          onTime: 0,
          late: 0,
          leave: 0,
          absent: 0,
        };
        bars.set(key, bar);
      }
      bar[kindOf(day)] += 1;
    }
  }
  return {
    trendUnit,
    trend: [...bars.values()].sort((a, b) => a.key.localeCompare(b.key)),
  };
}

/** Sebaran jam datang per 15 menit, dihitung dari jam masuk. */
function arrivalBins(rows: RecapRow[]) {
  const bins = Array.from({ length: LAST_BIN - FIRST_BIN + 1 }, (_, index) => ({
    /** Menit dari jam masuk ke awal kelompok ini. */
    from: (FIRST_BIN + index) * BIN,
    size: BIN,
    isLate: FIRST_BIN + index >= 0,
    count: 0,
  }));
  for (const { late } of rows.flatMap((row) => row.days)) {
    if (late === null) continue;
    // Datang tepat di jam masuk masih ikut kelompok sebelum jam masuk.
    const bin = Math.ceil(late / BIN) - 1;
    bins[Math.min(LAST_BIN, Math.max(FIRST_BIN, bin)) - FIRST_BIN].count += 1;
  }
  return bins;
}

function divisionsOf(rows: RecapRow[]) {
  return [...Map.groupBy(rows, (row) => row.division || "Tanpa divisi")]
    .map(([name, members]) => {
      const add = (key: "onTime" | "present" | "late" | "absent") =>
        members.reduce((total, row) => total + row[key], 0);
      return {
        name,
        members: members.length,
        late: add("late"),
        absent: add("absent"),
        rate: percent(add("onTime"), add("present")),
      };
    })
    .filter((division) => division.rate !== null)
    .sort((a, b) => b.rate! - a.rate! || a.name.localeCompare(b.name));
}
