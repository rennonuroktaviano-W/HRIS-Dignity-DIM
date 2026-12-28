import "server-only";
import type { PerformanceTarget } from "@/types/services";
import type { CurrentUser } from "./auth";
import { query } from "./db";

/** Rata-rata pencapaian dalam persen. Tiap target dihitung paling tinggi 100. */
export function performanceScore(targets: PerformanceTarget[]): number {
  if (targets.length === 0) return 0;
  const total = targets.reduce(
    (sum, item) => sum + Math.min(1, item.actual / item.target),
    0,
  );
  return Math.round((total / targets.length) * 100);
}

/** Target milik sendiri per bulan, dari bulan terbaru. */
export async function performanceOverview(user: CurrentUser) {
  const rows = await query<PerformanceTarget & { period: string }>(
    `SELECT id, period, name, unit, target, actual FROM performance_targets
     WHERE employee_id = ? ORDER BY period DESC, id LIMIT 300`,
    [user.employeeId],
  );
  const months = Map.groupBy(rows, (row) => row.period);
  return {
    months: [...months].slice(0, 12).map(([period, targets]) => ({
      period,
      score: performanceScore(targets),
      targets: targets.map(({ name, unit, target, actual }) => ({
        name,
        unit,
        target,
        actual,
      })),
    })),
  };
}
