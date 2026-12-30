import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { listApprovers } from "@/lib/server/team-leave";

export const GET = handle(async (request) => ({
  employees: await listApprovers(await authenticate(request)),
}));
