import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClientActiveButton } from "@/components/clients/client-active-button";
import { DeleteClientButton } from "@/components/clients/delete-client-button";
import { CompanyLogo } from "@/components/company/company-logo";
import { HrList } from "@/components/clients/hr-list";
import { Facts } from "@/components/ui/facts";
import { Icon } from "@/components/ui/icon";
import { IdCard } from "@/components/ui/id-card";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { parseId } from "@/lib/server/admin/id";
import { findClient } from "@/lib/server/owner/clients";
import { requireOwner } from "@/lib/server/owner/session";
import { dateTime, longDate } from "@/utils/format";
import { clientLogoUrl } from "@/utils/logo";
import { THEMES } from "@/utils/themes";
import { TIMEZONE_LABELS } from "@/utils/timezones";

export const metadata: Metadata = { title: "Detail perusahaan" };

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
        <Link
          href={`/pemilik/klien/${client.id}/ubah`}
          className={buttons.primary}
        >
          <Icon name="edit" size={20} />
          Ubah data
        </Link>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[334px_minmax(0,1fr)]">
        <section data-theme={client.theme} className="grid gap-4 text-content">
          <IdCard
            name={client.name}
            text={`Kode login ${client.code}`}
            picture={
              <CompanyLogo
                src={clientLogoUrl(client.id, client.logoPath)}
                name={client.name}
                className="size-24 rounded-[32px]"
              />
            }
          >
            <Tag tone={client.isActive ? "brand" : "neutral"}>
              {client.isActive ? "Aktif" : "Nonaktif"}
            </Tag>
          </IdCard>
          <div className={panel}>
            <Facts
              rows={[
                ["Karyawan aktif", client.employees],
                ["Kantor", client.offices || "Belum diisi HR"],
                ["Jam kerja", `${client.workStart} sampai ${client.workEnd}`],
                ["Zona waktu", TIMEZONE_LABELS[client.timezone] ?? client.timezone],
                [
                  "Terakhir dipakai",
                  client.lastLoginAt ? dateTime(client.lastLoginAt) : "Belum pernah",
                ],
                ["Warna aplikasi", THEMES[client.theme]],
              ]}
            />
          </div>
        </section>
        <div className="grid gap-4">
          <section className={panel}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[21px] leading-7 font-bold">Akun HR</h2>
              {client.isActive && (
                <Link
                  href={`/pemilik/hr/tambah?klien=${client.id}`}
                  className={client.hr.length ? buttons.soft : buttons.primary}
                >
                  <Icon name="plus" size={20} />
                  Buat akun HR
                </Link>
              )}
            </div>
            {client.hr.length > 0 ? (
              <HrList accounts={client.hr} />
            ) : (
              <p className="text-muted">
                Perusahaan ini belum punya akun HR, jadi belum bisa dipakai.
              </p>
            )}
          </section>
          <section
            className={`${panel} flex flex-wrap items-center justify-between gap-4`}
          >
            <div className="min-w-0 flex-1 basis-52">
              <h2 className="font-display text-[21px] leading-7 font-bold">
                {client.isActive ? "Berhenti berlangganan" : "Perusahaan dinonaktifkan"}
              </h2>
              <p className="mt-0.5 text-[15px] text-muted">
                Semua datanya tetap tersimpan.
              </p>
            </div>
            <ClientActiveButton
              id={client.id}
              name={client.name}
              isActive={client.isActive}
            />
          </section>
          <section
            className={`${panel} flex flex-wrap items-center justify-between gap-4`}
          >
            <div className="min-w-0 flex-1 basis-52">
              <h2 className="font-display text-[21px] leading-7 font-bold">Hapus perusahaan</h2>
              <p className="mt-0.5 text-[15px] text-muted">
                Semua datanya hilang dan tidak bisa dikembalikan.
              </p>
            </div>
            <DeleteClientButton
              id={client.id}
              name={client.name}
              code={client.code}
              employees={client.employees}
            />
          </section>
        </div>
      </div>
    </>
  );
}
