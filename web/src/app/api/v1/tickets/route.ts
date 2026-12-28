import { choice, handle, readJson, text } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { createTicket, listTickets } from "@/lib/server/tickets";
import { TICKET_CATEGORIES, type TicketCategory } from "@/types/services";

export const GET = handle(async (request) =>
  listTickets(await authenticate(request)),
);

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const body = await readJson(request);
  return createTicket(user, {
    category: choice(
      body.category,
      Object.keys(TICKET_CATEGORIES) as TicketCategory[],
      "Pilih jenis tiket",
    ),
    subject: text(body.subject, "Isi judul", 150),
    body: text(body.body, "Tulis pertanyaan atau keluhanmu", 2000),
  });
});
