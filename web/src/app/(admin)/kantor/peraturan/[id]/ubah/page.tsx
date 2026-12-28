import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RegulationForm } from "@/components/company/regulation-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { listRegulations } from "@/lib/server/regulations";

export const metadata: Metadata = { title: "Ubah peraturan" };

export default async function EditRegulationPage({
  params,
}: PageProps<"/kantor/peraturan/[id]/ubah">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const [regulation] = id ? await listRegulations(user, id) : [];
  if (!regulation) notFound();
  return (
    <>
      <PageHeader
        title="Ubah peraturan"
        description={regulation.title}
        backHref={`/kantor/peraturan/${regulation.id}`}
      />
      <FreshOnReturn>
        <RegulationForm regulation={regulation} />
      </FreshOnReturn>
    </>
  );
}
