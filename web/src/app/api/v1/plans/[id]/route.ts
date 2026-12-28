import { readPathId } from "@/lib/server/admin/id";
import { handle, readForm } from "@/lib/server/api";
import { MAX_FORM_MB } from "@/lib/server/attachments";
import { authenticate } from "@/lib/server/auth";
import { deletePlan, updatePlan } from "@/lib/server/plans";

type Context = RouteContext<"/api/v1/plans/[id]">;

export const POST = handle<Context>(async (request, { params }) => {
  const user = await authenticate(request);
  const id = readPathId((await params).id);
  return updatePlan(user, id, await readForm(request, MAX_FORM_MB));
});

export const DELETE = handle<Context>(async (request, { params }) => {
  const user = await authenticate(request);
  return deletePlan(user, readPathId((await params).id));
});
