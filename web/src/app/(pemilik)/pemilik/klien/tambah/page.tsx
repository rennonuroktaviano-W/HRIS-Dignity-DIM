import type { Metadata } from "next";
import { ClientForm } from "@/components/clients/client-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { requireOwner } from "@/lib/server/owner/session";

export const metadata: Metadata = { title: "Tambah klien" };

export default async function NewClientPage() {
  await requireOwner();
  return (
    <>
      <PageHeader
        title="Tambah klien"
        description="HR klien mengisi kantor dan karyawan sendiri setelah masuk"
        backHref="/pemilik/klien"
      />
      <FreshOnReturn>
        <ClientForm />
      </FreshOnReturn>
    </>
  );
}
