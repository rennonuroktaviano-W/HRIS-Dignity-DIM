import { handle, readForm } from "@/lib/server/api";
import { MAX_FORM_MB } from "@/lib/server/attachments";
import { authenticate } from "@/lib/server/auth";
import { sendReport } from "@/lib/server/performance";

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  return sendReport(user, await readForm(request, MAX_FORM_MB));
});
