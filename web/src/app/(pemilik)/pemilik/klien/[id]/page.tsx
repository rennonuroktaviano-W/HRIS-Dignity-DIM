import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ClientActiveButton,
  ResetHrButton,
} from "@/components/clients/client-actions";
import { TIMEZONE_LABELS } from "@/components/clients/timezones";
import { Facts } from "@/components/ui/facts";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { IdCard } from "@/components/ui/id-card";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { parseId } from "@/lib/server/admin/id";
import { findClient } from "@/lib/server/owner/clients";
import { requireOwner } from "@/lib/server/owner/session";
import { dateTime, longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Detail klien" };

export default async function ClientPage({
  params,
}: PageProps<"/pemilik/klien/[id]">) {
  await requireOwner();
  const id = parseId((await params).id);
  const client = id && (await findClient(id));
  if (!client) notFound();

  return (
    <>
      <PageHeader
        title={client.name}
        description={`Klien sejak ${longDate(client.createdAt.slice(0, 10))}`}
        backHref="/pemilik/klien"
      >
        <Tag tone={client.isActive ? "success" : "neutral"}>
          {client.isActive ? "Aktif" : "Nonaktif"}
        </Tag>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[334px_minmax(0,1fr)]">
        <section className="grid gap-9 overflow-hidden rounded-[26px] bg-pale px-6 py-9">
          <IdCard name={client.name} code={client.code} />
          <Facts
            rows={[
              ["Kode login", client.code],
              ["Karyawan aktif", client.employees],
              ["Kantor", client.offices || "Belum diisi HR"],
              ["Jam kerja", `${client.workStart} sampai ${client.workEnd}`],
              ["Zona waktu", TIMEZONE_LABELS[client.timezone] ?? client.timezone],
              [
                "Terakhir dipakai",
                client.lastLoginAt ? dateTime(client.lastLoginAt) : "Belum pernah",
              ],
            ]}
          />
          <Link
            href={`/pemilik/klien/${client.id}/ubah`}
            className={`${buttons.soft} bg-white`}
          >
            Ubah data
          </Link>
        </section>
        <div className="grid gap-4">
          <section className={panel}>
            <h2 className="text-[19px] font-bold">Akun HR</h2>
            {client.hr.length === 0 && (
              <p className="mt-2 text-muted">Klien ini belum punya akun HR.</p>
            )}
            <ul className="mt-3 grid gap-3">
              {client.hr.map((account) => (
                <li
                  key={account.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-canvas px-4 py-3"
                >
                  <p className="min-w-0 flex-1 basis-44">
                    <b className="block wrap-break-word">{account.name}</b>
                    <span className="text-[13px] text-muted">
                      {account.lastLoginAt
                        ? `Terakhir masuk ${dateTime(account.lastLoginAt)}`
                        : "Belum pernah masuk"}
                    </span>
                  </p>
                  {account.isActive ? (
                    <FreshOnReturn>
                      <ResetHrButton id={account.id} name={account.name} />
                    </FreshOnReturn>
                  ) : (
                    <Tag tone="neutral">Nonaktif</Tag>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <section
            className={`${panel} flex flex-wrap items-center justify-between gap-4`}
          >
            <div className="min-w-0 flex-1 basis-52">
              <h2 className="text-[19px] font-bold">
                {client.isActive ? "Berhenti berlangganan" : "Klien dinonaktifkan"}
              </h2>
              <p className="mt-0.5 text-[15px] text-muted">
                Semua data klien tetap tersimpan.
              </p>
            </div>
            <ClientActiveButton
              id={client.id}
              name={client.name}
              isActive={client.isActive}
            />
          </section>
        </div>
      </div>
    </>
  );
}
