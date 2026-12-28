import "server-only";
import type {
  TicketCategory,
  TicketMessage,
  TicketStatus,
} from "@/types/services";
import { ApiError } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query, transaction } from "./db";
import { toLocal } from "./time";

const notFound = () => new ApiError(404, "not_found", "Tiket tidak ditemukan.");

/** Tiket milik sendiri, dari yang terakhir berubah. */
export async function listTickets(user: CurrentUser) {
  const rows = await query<{
    id: number;
    category: TicketCategory;
    subject: string;
    status: TicketStatus;
    updated_at: Date;
  }>(
    `SELECT id, category, subject, status, updated_at FROM tickets
     WHERE employee_id = ? ORDER BY updated_at DESC, id DESC LIMIT 50`,
    [user.employeeId],
  );
  return {
    tickets: rows.map(({ updated_at, ...row }) => ({
      ...row,
      updatedAt: toLocal(updated_at, user.timezone),
    })),
  };
}

export async function ticketMessages(
  user: CurrentUser,
  ticketId: number,
): Promise<TicketMessage[]> {
  const rows = await query<{
    id: number;
    name: string;
    is_hr: number;
    body: string;
    created_at: Date;
  }>(
    `SELECT m.id, e.name, m.is_hr, m.body, m.created_at
     FROM ticket_messages m
     JOIN users u ON u.id = m.user_id
     JOIN employees e ON e.id = u.employee_id
     WHERE m.ticket_id = ? ORDER BY m.id`,
    [ticketId],
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    isHr: Boolean(row.is_hr),
    // HR bisa membalas tiketnya sendiri, jadi sisi pesan mengikuti peran.
    isMine: !row.is_hr,
    body: row.body,
    sentAt: toLocal(row.created_at, user.timezone),
  }));
}

export async function findOwnTicket(user: CurrentUser, id: number) {
  const [ticket] = await query<{
    id: number;
    category: TicketCategory;
    subject: string;
    status: TicketStatus;
    updated_at: Date;
  }>(
    `SELECT id, category, subject, status, updated_at FROM tickets
     WHERE id = ? AND employee_id = ?`,
    [id, user.employeeId],
  );
  if (!ticket) throw notFound();
  const { updated_at, ...rest } = ticket;
  return {
    ...rest,
    updatedAt: toLocal(updated_at, user.timezone),
    messages: await ticketMessages(user, id),
  };
}

export async function createTicket(
  user: CurrentUser,
  input: { category: TicketCategory; subject: string; body: string },
) {
  const now = new Date();
  const id = await transaction(async (db) => {
    const { insertId } = await execute(
      `INSERT INTO tickets (employee_id, category, subject, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      [user.employeeId, input.category, input.subject, now, now],
      db,
    );
    await execute(
      `INSERT INTO ticket_messages (ticket_id, user_id, is_hr, body, created_at)
       VALUES (?, ?, 0, ?, ?)`,
      [insertId, user.userId, input.body, now],
      db,
    );
    return insertId;
  });
  return findOwnTicket(user, id);
}

/** Balasan karyawan di tiketnya sendiri, atau balasan HR di perusahaannya. */
export async function replyTicket(
  user: CurrentUser,
  id: number,
  body: string,
  asHr: boolean,
) {
  const now = new Date();
  await transaction(async (db) => {
    const [ticket] = await query<{ status: TicketStatus }>(
      `SELECT t.status FROM tickets t JOIN employees e ON e.id = t.employee_id
       WHERE t.id = ? AND ${asHr ? "e.company_id" : "e.id"} = ? FOR UPDATE`,
      [id, asHr ? user.companyId : user.employeeId],
      db,
    );
    if (!ticket) throw notFound();
    if (ticket.status === "closed") {
      throw new ApiError(409, "closed", "Tiket ini sudah selesai.");
    }
    await execute(
      `INSERT INTO ticket_messages (ticket_id, user_id, is_hr, body, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [id, user.userId, asHr, body, now],
      db,
    );
    await execute(
      "UPDATE tickets SET status = ?, updated_at = ? WHERE id = ?",
      [asHr ? "answered" : "open", now, id],
      db,
    );
  });
}
