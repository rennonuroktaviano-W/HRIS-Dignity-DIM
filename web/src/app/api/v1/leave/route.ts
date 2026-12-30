import { choice, handle, readForm, text } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import {
  LEAVE_APPROVERS,
  LEAVE_TYPES,
  leaveOverview,
  submitLeave,
} from "@/lib/server/leave";

export const GET = handle(async (request) =>
  leaveOverview(await authenticate(request)),
);

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const form = await readForm(request);
  const attachment = form.get("attachment");
  return submitLeave(user, {
    type: choice(form.get("type"), LEAVE_TYPES, "Jenis pengajuan tidak dikenal"),
    start: form.get("start"),
    end: form.get("end"),
    reason: text(form.get("reason"), "Isi alasan", 500),
    attachment: attachment instanceof File ? attachment : null,
    sendTo: choice(
      form.get("sendTo") ?? "hr",
      LEAVE_APPROVERS,
      "Tujuan pengajuan tidak dikenal",
    ),
    approverId: form.get("approverId"),
  });
});
