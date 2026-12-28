import { handle, readForm, text } from "@/lib/server/api";
import { MAX_FORM_MB, readFiles } from "@/lib/server/attachments";
import { authenticate } from "@/lib/server/auth";
import {
  cancelResign,
  resignOverview,
  submitResign,
} from "@/lib/server/resign";

export const GET = handle(async (request) =>
  resignOverview(await authenticate(request)),
);

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const form = await readForm(request, MAX_FORM_MB);
  return submitResign(user, {
    lastDay: form.get("lastDay"),
    reason: text(form.get("reason"), "Isi alasan", 500),
    files: readFiles(form),
  });
});

export const DELETE = handle(async (request) =>
  cancelResign(await authenticate(request)),
);
