import type { Metadata } from "next";
import { ItemForm } from "@/components/facilities/item-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { requireHr } from "@/lib/server/admin/session";
import { localDate } from "@/lib/server/time";

export const metadata: Metadata = { title: "Tambah barang" };

export default async function NewItemPage() {
  const user = await requireHr();
  return (
    <>
      <PageHeader
        title="Tambah barang"
        description="Setelah disimpan, karyawan langsung bisa meminjamnya"
        backHref="/peminjaman/barang"
      />
      <FreshOnReturn>
        <ItemForm today={localDate(new Date(), user.timezone)} />
      </FreshOnReturn>
    </>
  );
}
