import { readPathId } from "@/lib/server/admin/id";
import { handle, readJson, text } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { findOwnTicket, replyTicket } from "@/lib/server/tickets";

export const POST = handle<RouteContext<"/api/v1/tickets/[id]/messages">>(
  async (request, { params }) => {
    const user = await authenticate(request);
    const id = readPathId((await params).id);
    const { body } = await readJson(request);
    await replyTicket(user, id, text(body, "Tulis pesan", 2000), false);
    return findOwnTicket(user, id);
  },
);
