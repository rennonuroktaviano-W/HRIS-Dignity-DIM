import type { Metadata } from "next";
import { HrForm } from "@/components/clients/hr-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { listActiveClients } from "@/lib/server/owner/hr";
import { requireOwner } from "@/lib/server/owner/session";

export const metadata: Metadata = { title: "Buat akun HR" };

export default async function NewHrPage({
  searchParams,
}: PageProps<"/pemilik/hr/tambah">) {
  await requireOwner();
  const [clients, { klien }] = await Promise.all([
    listActiveClients(),
    searchParams,
  ]);
  const selected = clients.find((client) => String(client.id) === klien);
  return (
    <>
      <PageHeader
        title="Buat akun HR"
        description="HR mengisi kantor dan karyawan sendiri setelah masuk"
        backHref="/pemilik/hr"
      />
      {clients.length > 0 ? (
        <FreshOnReturn>
          <HrForm
            key={selected?.id}
            clients={clients}
            clientId={selected?.id}
          />
        </FreshOnReturn>
      ) : (
        <section className={`${panel} grid justify-items-start gap-4`}>
          <p className="text-muted">Buat perusahaannya dulu, ya.</p>
          <Link href="/pemilik/klien/tambah" className={buttons.primary}>
            Buat perusahaan
          </Link>
        </section>
      )}
    </>
  );
}
