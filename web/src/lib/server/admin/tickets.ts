import "server-only";
import type { TicketCategory, TicketStatus } from "@/types/services";
import { ApiError } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
import { notify } from "../notifications";
import { PICTURE } from "../pictures";
import { readReply, replyTicket, ticketMessages } from "../tickets";
import { toLocal } from "../time";
import { type ListInput, listRequests } from "./requests";

export async function listAllTickets(user: CurrentUser, input: ListInput) {
  const result = await listRequests<
    TicketStatus,
    {
      id: number;
      name: string;
      position: string;
      category: TicketCategory;
      subject: string;
      status: TicketStatus;
      updated_at: Date;
    }
  >(user, input, {
    table: "tickets",
    filters: {
      open: "r.status = 'open'",
      answered: "r.status = 'answered'",
      closed: "r.status = 'closed'",
    },
    columns: "r.category, r.subject, r.status, r.updated_at",
    order: "r.status = 'open' DESC, r.updated_at DESC, r.id DESC",
    searchColumns: ["r.subject"],
  });
  return {
    ...result,
    rows: result.rows.map(({ updated_at, ...row }) => ({
      ...row,
      updatedAt: toLocal(updated_at, user.timezone),
    })),
  };
}

export async function findTicket(user: CurrentUser, id: number) {
  const [row] = await query<{
    id: number;
    employeeId: number;
    name: string;
    picture: string | null;
    category: TicketCategory;
    subject: string;
    status: TicketStatus;
  }>(
    `SELECT t.id, t.employee_id AS employeeId, e.name, ${PICTURE}, t.category, t.subject,
            t.status
     FROM tickets t JOIN employees e ON e.id = t.employee_id
     WHERE t.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  return row ? { ...row, messages: await ticketMessages(user, id) } : null;
}

export const answerTicket = (user: CurrentUser, id: number, form: FormData) =>
  replyTicket(user, id, readReply(form, "Tulis jawaban"), true);

/** Mengunci percakapan. Balasan ditolak sampai HR membukanya lagi. */
export async function closeTicket(user: CurrentUser, id: number) {
  const { affectedRows } = await execute(
    `UPDATE tickets t JOIN employees e ON e.id = t.employee_id
     SET t.status = 'closed', t.updated_at = ?
     WHERE t.id = ? AND e.company_id = ? AND t.status <> 'closed'`,
    [new Date(), id, user.companyId],
  );
  if (affectedRows === 0) {
    throw new ApiError(409, "closed", "Percakapan ini sudah dikunci.");
  }
  await notifyOwner(id, "Tiketmu selesai dan dikunci HR");
}

/** Membuka kunci. Statusnya kembali mengikuti pengirim pesan terakhir. */
export async function reopenTicket(user: CurrentUser, id: number) {
  const { affectedRows } = await execute(
    `UPDATE tickets t JOIN employees e ON e.id = t.employee_id
     SET t.status = IF(
           (SELECT m.is_hr FROM ticket_messages m
            WHERE m.ticket_id = t.id ORDER BY m.id DESC LIMIT 1),
           'answered', 'open'),
         t.updated_at = ?
     WHERE t.id = ? AND e.company_id = ? AND t.status = 'closed'`,
    [new Date(), id, user.companyId],
  );
  if (affectedRows === 0) {
    throw new ApiError(409, "not_closed", "Percakapan ini tidak dikunci.");
  }
  await notifyOwner(id, "HR membuka lagi tiketmu");
}

async function notifyOwner(id: number, title: string) {
  const [ticket] = await query<{ employee_id: number; subject: string }>(
    "SELECT employee_id, subject FROM tickets WHERE id = ?",
    [id],
  );
  await notify(
    { employeeId: ticket.employee_id },
    { type: "ticket", targetId: id, title, body: ticket.subject },
  );
}
