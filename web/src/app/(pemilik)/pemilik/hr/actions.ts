"use server";

import { readId } from "@/lib/server/admin/id";
import { createHr, resetHrPassword } from "@/lib/server/owner/hr";
import { runOwnerAction } from "@/lib/server/owner/session";

export async function createHrAction(form: FormData) {
  return runOwnerAction(() => createHr(form));
}

export async function resetHrPasswordAction(userId: number) {
  return runOwnerAction(() => resetHrPassword(readId(userId)));
}
