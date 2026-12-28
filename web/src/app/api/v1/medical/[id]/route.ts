import { readPathId } from "@/lib/server/admin/id";
import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { cancelClaim } from "@/lib/server/medical";

export const DELETE = handle<RouteContext<"/api/v1/medical/[id]">>(
  async (request, { params }) =>
    cancelClaim(await authenticate(request), readPathId((await params).id)),
);
