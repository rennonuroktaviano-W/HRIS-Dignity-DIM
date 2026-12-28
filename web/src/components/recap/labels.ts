import type { DayCounts } from "@/lib/server/admin/recap-stats";
import { minutesToClock } from "@/utils/punctuality";

/** Urut dari bawah ke atas di grafik. Warnanya sama di semua grafik. */
export const KINDS: { key: keyof DayCounts; label: string; fill: string }[] = [
  { key: "onTime", label: "Tepat waktu", fill: "bg-primary" },
  { key: "late", label: "Terlambat", fill: "bg-chart-late" },
  { key: "leave", label: "Cuti, izin, sakit", fill: "bg-chart-leave" },
  { key: "absent", label: "Tidak absen", fill: "bg-chart-absent" },
];

export const arrivalText = (minutes: number | null) =>
  minutes === null ? "-" : minutesToClock(minutes);
