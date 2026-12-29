import type { Metadata } from "next";
import { FacilityHeader } from "@/components/facilities/facility-header";
import { ItemButton } from "@/components/facilities/item-dialog";
import { ItemCard } from "@/components/facilities/item-card";
import { list } from "@/components/ui/styles";
import { requireHr } from "@/lib/server/admin/session";
import { listItems } from "@/lib/server/facilities";

export const metadata: Metadata = { title: "Barang dan fasilitas" };

export default async function ItemsPage() {
  const items = await listItems(await requireHr());
  return (
    <>
      <FacilityHeader description={`${items.length} barang dan fasilitas`}>
        <ItemButton />
      </FacilityHeader>
      {items.length > 0 ? (
        <ul className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </ul>
      ) : (
        <p className={list.empty}>
          Belum ada barang. Tambahkan dulu, supaya karyawan bisa meminjam.
        </p>
      )}
    </>
  );
}
