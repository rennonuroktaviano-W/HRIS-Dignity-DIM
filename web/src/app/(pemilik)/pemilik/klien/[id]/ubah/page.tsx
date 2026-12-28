import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClientForm } from "@/components/clients/client-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { parseId } from "@/lib/server/admin/id";
import { findClient } from "@/lib/server/owner/clients";
import { requireOwner } from "@/lib/server/owner/session";

export const metadata: Metadata = { title: "Ubah perusahaan" };

export default async function EditClientPage({
  params,
}: PageProps<"/pemilik/klien/[id]/ubah">) {
  await requireOwner();
  const id = parseId((await params).id);
  const client = id && (await findClient(id));
  if (!client) notFound();
  const { name, code, workStart, workEnd, theme } = client;
  return (
    <>
      <PageHeader title="Ubah perusahaan" backHref={`/pemilik/klien/${client.id}`} />
      <FreshOnReturn>
        <ClientForm client={{ id: client.id, name, code, workStart, workEnd, theme }} />
      </FreshOnReturn>
    </>
  );
}
