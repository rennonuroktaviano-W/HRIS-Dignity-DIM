import type { Metadata } from "next";
import { FacilityHeader } from "@/components/facilities/facility-header";
import { ItemCard } from "@/components/facilities/item-card";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { buttons, list } from "@/components/ui/styles";
import { requireHr } from "@/lib/server/admin/session";
import { listItems } from "@/lib/server/facilities";

export const metadata: Metadata = { title: "Barang dan fasilitas" };

export default async function ItemsPage() {
  const items = await listItems(await requireHr());
  return (
    <>
      <FacilityHeader description={`${items.length} barang dan fasilitas`}>
        <Link href="/peminjaman/barang/tambah" className={buttons.primary}>
          <Icon name="plus" size={20} />
          Tambah barang
        </Link>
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
