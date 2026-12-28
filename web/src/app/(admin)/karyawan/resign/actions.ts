"use server";

import { runHrAction } from "@/lib/server/admin/action";
import { readId } from "@/lib/server/admin/id";
import { reviewResign } from "@/lib/server/admin/resign";
import type { Decision } from "@/types/admin";

export async function reviewResignAction(
  id: number,
  decision: Decision,
  note: string,
) {
  return runHrAction((user) => reviewResign(user, readId(id), decision, note));
}
