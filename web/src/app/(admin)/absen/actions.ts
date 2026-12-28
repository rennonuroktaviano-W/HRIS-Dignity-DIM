"use server";

import { runHrAction } from "@/lib/server/admin/action";
import { reviewAttendance } from "@/lib/server/admin/attendance";
import { readId } from "@/lib/server/admin/id";
import type { Decision } from "@/types/admin";

export async function reviewAttendanceAction(
  id: number,
  decision: Decision,
  note: string,
) {
  return runHrAction((user) =>
    reviewAttendance(user, readId(id), decision, note),
  );
}
