import { readPathId } from "@/lib/server/admin/id";
import { handle, readJson } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { leaveOverview } from "@/lib/server/leave";
import { reviewTeamLeave } from "@/lib/server/team-leave";

export const POST = handle<RouteContext<"/api/v1/leave/team/[id]">>(
  async (request, { params }) => {
    const user = await authenticate(request);
    const id = readPathId((await params).id);
    const { decision, note } = await readJson(request);
    await reviewTeamLeave(user, id, decision, note);
    return leaveOverview(user);
  },
);
