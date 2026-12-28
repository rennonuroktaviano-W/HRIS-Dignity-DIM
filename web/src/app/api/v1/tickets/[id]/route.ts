import { readPathId } from "@/lib/server/admin/id";
import { handle } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { findOwnTicket } from "@/lib/server/tickets";

export const GET = handle<RouteContext<"/api/v1/tickets/[id]">>(
  async (request, { params }) =>
    findOwnTicket(await authenticate(request), readPathId((await params).id)),
);
