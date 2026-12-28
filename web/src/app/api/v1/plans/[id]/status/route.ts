import { readPathId } from "@/lib/server/admin/id";
import { choice, handle, readJson } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { setPlanStatus } from "@/lib/server/plans";

export const POST = handle<RouteContext<"/api/v1/plans/[id]/status">>(
  async (request, { params }) => {
    const user = await authenticate(request);
    const id = readPathId((await params).id);
    const { status, result } = await readJson(request);
    return setPlanStatus(user, id, {
      status: choice(
        status,
        ["planned", "done"] as const,
        "Status plan tidak dikenal",
      ),
      result,
    });
  },
);
