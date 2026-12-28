import { handle, readForm } from "@/lib/server/api";
import { MAX_FORM_MB } from "@/lib/server/attachments";
import { authenticate } from "@/lib/server/auth";
import { createPlan, listPlans } from "@/lib/server/plans";

export const GET = handle(async (request) =>
  listPlans(await authenticate(request)),
);

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  return createPlan(user, await readForm(request, MAX_FORM_MB));
});
