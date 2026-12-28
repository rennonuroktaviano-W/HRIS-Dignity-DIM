"use server";

import { redirect } from "next/navigation";
import { readId } from "@/lib/server/admin/id";
import {
  createClient,
  deleteClient,
  setClientActive,
  updateClient,
} from "@/lib/server/owner/clients";
import { runOwnerAction } from "@/lib/server/owner/session";

export async function createClientAction(form: FormData) {
  let id = 0;
  const result = await runOwnerAction(async () => {
    id = await createClient(form);
  });
  if (result.ok) redirect(`/pemilik/klien/${id}`);
  return result;
}

export async function updateClientAction(id: number, form: FormData) {
  const result = await runOwnerAction(() => updateClient(readId(id), form));
  if (result.ok) redirect(`/pemilik/klien/${id}`);
  return result;
}

export async function setClientActiveAction(id: number, isActive: boolean) {
  return runOwnerAction(() => setClientActive(readId(id), isActive === true));
}

export async function deleteClientAction(id: number, code: string) {
  const result = await runOwnerAction(() => deleteClient(readId(id), code));
  if (result.ok) redirect("/pemilik/klien");
  return result;
}
