import type { Metadata } from "next";
import { ClientForm } from "@/components/clients/client-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { requireOwner } from "@/lib/server/owner/session";

export const metadata: Metadata = { title: "Buat perusahaan" };

export default async function NewClientPage() {
  await requireOwner();
  return (
    <>
      <PageHeader
        title="Buat perusahaan"
        description="Akun HR-nya dibuat setelah ini"
        backHref="/pemilik/klien"
      />
      <FreshOnReturn>
        <ClientForm />
      </FreshOnReturn>
    </>
  );
}
