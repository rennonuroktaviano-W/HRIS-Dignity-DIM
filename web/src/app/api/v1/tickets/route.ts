import { choice, handle, readForm, text } from "@/lib/server/api";
import { MAX_FORM_MB, readFiles } from "@/lib/server/attachments";
import { authenticate } from "@/lib/server/auth";
import { createTicket, listTickets } from "@/lib/server/tickets";
import { TICKET_CATEGORIES, type TicketCategory } from "@/types/services";

export const GET = handle(async (request) =>
  listTickets(await authenticate(request)),
);

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const form = await readForm(request, MAX_FORM_MB);
  return createTicket(user, {
    category: choice(
      form.get("category"),
      Object.keys(TICKET_CATEGORIES) as TicketCategory[],
      "Pilih jenis tiket",
    ),
    subject: text(form.get("subject"), "Isi judul", 150),
    body: text(form.get("body"), "Tulis pertanyaan atau keluhanmu", 2000),
    files: readFiles(form),
  });
});
