"use server";

import { runHrAction } from "@/lib/server/admin/action";
import { readId } from "@/lib/server/admin/id";
import { reviewLeave } from "@/lib/server/admin/leave";
import type { Decision } from "@/types/admin";

export async function reviewLeaveAction(
  id: number,
  decision: Decision,
  note: string,
) {
  return runHrAction((user) => reviewLeave(user, readId(id), decision, note));
}
