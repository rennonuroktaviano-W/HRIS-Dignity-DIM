import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemPhoto } from "@/components/facilities/item-photo";
import { Facts } from "@/components/ui/facts";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { Photo } from "@/components/ui/photo";
import { buttons, heading, list, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { findItem } from "@/lib/server/admin/facility-items";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { displayValue, type Field } from "@/utils/employee-record";
import {
  CATEGORIES,
  CONDITIONS,
  ITEM_FIELDS,
  PURCHASE_FIELDS,
} from "@/utils/facility";
import { shortDate } from "@/utils/format";

export const metadata: Metadata = { title: "Detail barang" };

const columns = "lg:grid-cols-[1fr_1.2fr_0.8fr_0.8fr_1.4fr] lg:gap-4";

export default async function ItemPage({
  params,
}: PageProps<"/peminjaman/barang/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const item = id && (await findItem(user, id));
  if (!item) notFound();
  const { details, units } = item;
  const factsOf = (fields: Field[]): [string, string][] =>
    fields.map((field) => [field.label, displayValue(field, details[field.name]) ?? "Belum diisi"]);
  return (
    <>
      <PageHeader
        title={item.name}
        description={`${CATEGORIES[item.category]}, ${item.units.length || item.stock} unit`}
        backHref="/peminjaman/barang"
      >
        <Link href={`/peminjaman/barang/${item.id}/ubah`} className={buttons.primary}>
          <Icon name="edit" size={20} />
          Ubah barang
        </Link>
      </PageHeader>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className={`${panel} grid gap-4`}>
          <h2 className={heading}>Data barang</h2>
          {item.photo ? (
            <Photo
              src={item.photo}
              alt={`Foto ${item.name}`}
              className="max-h-72 w-full object-contain"
            />
          ) : (
            <ItemPhoto item={item} className="size-20 rounded-3xl" iconSize={36} />
          )}
          <Facts rows={factsOf(ITEM_FIELDS)} />
        </section>
        <section className={`${panel} grid gap-4`}>
          <h2 className={heading}>Pembelian dan catatan</h2>
          <Facts rows={factsOf(PURCHASE_FIELDS)} />
        </section>
      </div>
      <section className="grid gap-3">
        <h2 className={heading}>Unit barang</h2>
        {units.length > 0 ? (
          <div className={list.frame}>
            <div aria-hidden="true" className={`${list.head} ${columns}`}>
              {["No. barang", "Serial number", "Warna", "Kondisi", "Posisi"].map(
                (name) => (
                  <span key={name}>{name}</span>
                ),
              )}
            </div>
            <ul className={list.body}>
              {units.map((unit) => (
                <li
                  key={unit.id}
                  className={`grid gap-1.5 px-5 py-4 text-[15px] leading-[21px] lg:items-center lg:py-3 ${columns}`}
                >
                  <b className="wrap-break-word">{unit.number}</b>
                  <span className="wrap-break-word">
                    <span className="text-muted lg:hidden">SN </span>
                    {unit.serial ?? "-"}
                  </span>
                  <span className="wrap-break-word">
                    <span className="text-muted lg:hidden">Warna </span>
                    {unit.color ?? "-"}
                  </span>
                  <span>
                    <Tag tone={CONDITIONS[unit.condition].tone}>
                      {CONDITIONS[unit.condition].label}
                    </Tag>
                  </span>
                  <span className="min-w-0 wrap-break-word">
                    {unit.holder ? (
                      <>
                        Dipinjam{" "}
                        <Link
                          href={`/karyawan/${unit.holder.id}`}
                          className="font-semibold text-primary underline-offset-2 hover:underline"
                        >
                          {unit.holder.name}
                        </Link>
                        <span className="block text-[13px] text-muted">
                          Kembali {shortDate(unit.holder.returnOn)}
                        </span>
                      </>
                    ) : (
                      "Di kantor"
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className={list.empty}>
            Nomor barang, serial number, dan warna {item.stock} unitnya belum
            diisi. Tekan Ubah barang untuk melengkapinya.
          </p>
        )}
      </section>
    </>
  );
}
