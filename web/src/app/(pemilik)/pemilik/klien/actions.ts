"use server";

import { redirect } from "next/navigation";
import { readId } from "@/lib/server/admin/id";
import {
  createClient,
  resetHrPassword,
  setClientActive,
  updateClient,
} from "@/lib/server/owner/clients";
import { runOwnerAction } from "@/lib/server/owner/session";

export async function createClientAction(form: FormData) {
  return runOwnerAction(() => createClient(form));
}

export async function updateClientAction(id: number, form: FormData) {
  const result = await runOwnerAction(() => updateClient(readId(id), form));
  if (result.ok) redirect(`/pemilik/klien/${id}`);
  return result;
}

export async function setClientActiveAction(id: number, isActive: boolean) {
  return runOwnerAction(() => setClientActive(readId(id), isActive === true));
}

export async function resetHrPasswordAction(userId: number) {
  return runOwnerAction(() => resetHrPassword(readId(userId)));
}
