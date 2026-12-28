import { readPathId } from "@/lib/server/admin/id";
import { handle, readForm } from "@/lib/server/api";
import { MAX_FORM_MB } from "@/lib/server/attachments";
import { authenticate } from "@/lib/server/auth";
import { findOwnTicket, readReply, replyTicket } from "@/lib/server/tickets";

export const POST = handle<RouteContext<"/api/v1/tickets/[id]/messages">>(
  async (request, { params }) => {
    const user = await authenticate(request);
    const id = readPathId((await params).id);
    const form = await readForm(request, MAX_FORM_MB);
    await replyTicket(user, id, readReply(form, "Tulis pesan"), false);
    return findOwnTicket(user, id);
  },
);
