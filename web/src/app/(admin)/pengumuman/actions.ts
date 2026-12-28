"use server";

import { redirect } from "next/navigation";
import { runHrAction } from "@/lib/server/admin/action";
import {
  deleteAnnouncement,
  saveAnnouncement,
} from "@/lib/server/admin/announcements";
import { readId } from "@/lib/server/admin/id";

export async function saveAnnouncementAction(
  id: number | null,
  form: FormData,
) {
  const result = await runHrAction((user) =>
    saveAnnouncement(user, id === null ? null : readId(id), form),
  );
  if (result.ok) redirect("/pengumuman");
  return result;
}

export async function deleteAnnouncementAction(id: number) {
  const result = await runHrAction((user) =>
    deleteAnnouncement(user, readId(id)),
  );
  if (result.ok) redirect("/pengumuman");
  return result;
}
