import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Attachments } from "@/components/services/attachments";
import { TICKET } from "@/components/services/labels";
import { TicketAnswer } from "@/components/services/ticket-answer";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { findTicket } from "@/lib/server/admin/tickets";
import { TICKET_CATEGORIES } from "@/types/services";
import { dateTime } from "@/utils/format";

export const metadata: Metadata = { title: "Tiket HR" };

export default async function TicketPage({
  params,
}: PageProps<"/layanan/tiket/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const ticket = id && (await findTicket(user, id));
  if (!ticket) notFound();
  return (
    <>
      <PageHeader
        title={ticket.subject}
        description={`${ticket.name}, ${TICKET_CATEGORIES[ticket.category].toLowerCase()}`}
        backHref="/layanan/tiket"
        person={ticket}
      >
        <Tag tone={TICKET[ticket.status].tone}>
          {TICKET[ticket.status].label}
        </Tag>
      </PageHeader>
      <section className={`${panel} grid gap-6`}>
        <ul className="grid gap-4">
          {ticket.messages.map((message) => (
            <li
              key={message.id}
              className={`max-w-[85%] min-w-0 ${message.isHr ? "justify-self-end" : "justify-self-start"}`}
            >
              <p className="mb-1 px-1 text-[13px] text-muted">
                <b className="text-content">{message.name}</b>
                {message.isHr && " (HR)"}, {dateTime(message.sentAt)}
              </p>
              {message.body && (
                <p
                  className={`w-fit max-w-full rounded-[20px] px-4 py-3 text-[15px] leading-6 wrap-break-word whitespace-pre-line ${
                    message.isHr
                      ? "ml-auto rounded-br-md bg-deep text-white"
                      : "rounded-bl-md bg-field"
                  }`}
                >
                  {message.body}
                </p>
              )}
              <Attachments
                files={message.files}
                className={`${message.isHr ? "justify-end" : ""} ${message.body ? "mt-2" : ""}`}
              />
            </li>
          ))}
        </ul>
        {ticket.status === "closed" ? (
          <p className="flex items-center gap-3 border-t border-line pt-5 text-muted">
            <Icon name="lock" />
            Percakapan ini sudah dikunci. Karyawan bisa membuat tiket baru.
          </p>
        ) : (
          <FreshOnReturn>
            <TicketAnswer id={ticket.id} />
          </FreshOnReturn>
        )}
      </section>
    </>
  );
}
