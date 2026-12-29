import "server-only";
import type {
  TicketCategory,
  TicketMessage,
  TicketStatus,
} from "@/types/services";
import { ApiError, text } from "./api";
import {
  attach,
  attachmentsOf,
  readFiles,
  withFiles,
  withLinks,
} from "./attachments";
import type { CurrentUser } from "./auth";
import { execute, query, transaction } from "./db";
import { notify } from "./notifications";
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
  const filesOf = await attachmentsOf(
    "ticket_message_id",
    rows.map(({ id }) => id),
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    isHr: Boolean(row.is_hr),
    // HR bisa membalas tiketnya sendiri, jadi sisi pesan mengikuti peran.
    isMine: !row.is_hr,
    body: row.body,
    sentAt: toLocal(row.created_at, user.timezone),
    files: filesOf(row.id),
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
  const messages = await ticketMessages(user, id);
  return {
    ...rest,
    updatedAt: toLocal(updated_at, user.timezone),
    messages: messages.map((message) => ({
      ...message,
      files: withLinks(user, message.files),
    })),
  };
}

export async function createTicket(
  user: CurrentUser,
  input: {
    category: TicketCategory;
    subject: string;
    body: string;
    files: File[];
  },
) {
  const now = new Date();
  const id = await withFiles(input.files, (files) =>
    transaction(async (db) => {
      const ticket = await execute(
        `INSERT INTO tickets (employee_id, category, subject, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
        [user.employeeId, input.category, input.subject, now, now],
        db,
      );
      const message = await execute(
        `INSERT INTO ticket_messages (ticket_id, user_id, is_hr, body, created_at)
         VALUES (?, ?, 0, ?, ?)`,
        [ticket.insertId, user.userId, input.body, now],
        db,
      );
      await attach(
        db,
        "ticket_message_id",
        message.insertId,
        user.employeeId,
        files,
      );
      return ticket.insertId;
    }),
  );
  return findOwnTicket(user, id);
}

/** Isi balasan. Pesannya boleh kosong kalau ada lampiran. */
export function readReply(form: FormData, message: string) {
  const files = readFiles(form);
  const body = form.get("body");
  const isEmpty = typeof body !== "string" || !body.trim();
  return {
    files,
    body: isEmpty && files.length > 0 ? "" : text(body, message, 2000),
  };
}

/** Balasan karyawan di tiketnya sendiri, atau balasan HR di perusahaannya. */
export async function replyTicket(
  user: CurrentUser,
  id: number,
  reply: ReturnType<typeof readReply>,
  asHr: boolean,
) {
  const now = new Date();
  const ticket = await withFiles(reply.files, (files) =>
    transaction(async (db) => {
      const [ticket] = await query<{
        status: TicketStatus;
        employee_id: number;
        subject: string;
      }>(
        `SELECT t.status, t.employee_id, t.subject
         FROM tickets t JOIN employees e ON e.id = t.employee_id
         WHERE t.id = ? AND ${asHr ? "e.company_id" : "e.id"} = ? FOR UPDATE`,
        [id, asHr ? user.companyId : user.employeeId],
        db,
      );
      if (!ticket) throw notFound();
      if (ticket.status === "closed") {
        throw new ApiError(409, "closed", "Percakapan ini sudah dikunci HR.");
      }
      const message = await execute(
        `INSERT INTO ticket_messages (ticket_id, user_id, is_hr, body, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        [id, user.userId, asHr, reply.body, now],
        db,
      );
      await attach(
        db,
        "ticket_message_id",
        message.insertId,
        ticket.employee_id,
        files,
      );
      await execute(
        "UPDATE tickets SET status = ?, updated_at = ? WHERE id = ?",
        [asHr ? "answered" : "open", now, id],
        db,
      );
      return ticket;
    }),
  );
  if (asHr) {
    await notify(
      { employeeId: ticket.employee_id },
      {
        type: "ticket",
        targetId: id,
        title: "HR membalas tiketmu",
        body: ticket.subject,
      },
    );
  }
}
