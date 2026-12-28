"use server";

import { redirect } from "next/navigation";
import { runHrAction } from "@/lib/server/admin/action";
import {
  deleteAnnouncement,
  deleteComment,
  saveAnnouncement,
} from "@/lib/server/admin/announcements";
import { addComment } from "@/lib/server/announcement-social";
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

export async function replyAction(id: number, body: string) {
  return runHrAction(async (user) => {
    await addComment(user, readId(id), body);
  });
}

export async function deleteCommentAction(id: number, commentId: number) {
  return runHrAction((user) =>
    deleteComment(user, readId(id), readId(commentId)),
  );
}
