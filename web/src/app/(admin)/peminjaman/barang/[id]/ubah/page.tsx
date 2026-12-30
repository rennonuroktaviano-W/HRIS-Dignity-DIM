import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemForm } from "@/components/facilities/item-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { findItem } from "@/lib/server/admin/facility-items";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { localDate } from "@/lib/server/time";

export const metadata: Metadata = { title: "Ubah barang" };

export default async function EditItemPage({
  params,
}: PageProps<"/peminjaman/barang/[id]/ubah">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const item = id && (await findItem(user, id));
  if (!item) notFound();
  return (
    <>
      <PageHeader
        title="Ubah barang"
        description={item.name}
        backHref={`/peminjaman/barang/${item.id}`}
      />
      <FreshOnReturn>
        <ItemForm item={item} today={localDate(new Date(), user.timezone)} />
      </FreshOnReturn>
    </>
  );
}
