"use server";

import { runHrAction } from "@/lib/server/admin/action";
import { readId } from "@/lib/server/admin/id";
import { reviewLeave } from "@/lib/server/admin/leave";
import { saveAllQuotas, saveQuota } from "@/lib/server/admin/quotas";
import type { Decision } from "@/types/admin";

export async function reviewLeaveAction(
  id: number,
  decision: Decision,
  note: string,
) {
  return runHrAction((user) => reviewLeave(user, readId(id), decision, note));
}

export async function saveQuotaAction(id: number, year: number, days: number) {
  return runHrAction((user) => saveQuota(user, readId(id), year, days));
}

export async function saveAllQuotasAction(year: number, days: number) {
  return runHrAction((user) => saveAllQuotas(user, year, days));
}
