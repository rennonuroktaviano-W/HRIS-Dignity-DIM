"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  deleteItemAction,
  saveItemAction,
} from "@/app/(admin)/peminjaman/actions";
import { FieldInputs } from "@/components/employees/field-input";
import { FormFooter } from "@/components/employees/form-footer";
import { DeleteUnit } from "@/components/structure/delete-unit";
import { TextField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { SelectField } from "@/components/ui/select-field";
import { buttons, heading, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { ItemDetail } from "@/lib/server/admin/facility-items";
import type { FacilityCategory } from "@/types/facility";
import type { Row } from "@/utils/employee-record";
import {
  CATEGORIES,
  ITEM_FIELDS,
  MAX_UNITS,
  PURCHASE_FIELDS,
  unitFields,
} from "@/utils/facility";
import { shrinkImage } from "@/utils/shrink-image";
import { ItemPhoto } from "./item-photo";

const LIST = "/peminjaman/barang";

/** Formulir barang beserta data tiap unitnya. */
export function ItemForm({ item, today }: { item?: ItemDetail; today: string }) {
  const router = useRouter();
  const [category, setCategory] = useState<FacilityCategory>(
    item?.category ?? "electronic",
  );
  // `null` berarti fotonya dihapus, `undefined` berarti tidak diubah.
  const [photo, setPhoto] = useState<Blob | null>();
  const { run, isPending, error } = useServerAction(
    (form: FormData) => saveItemAction(item?.id ?? null, form),
    ({ id }) => router.replace(`${LIST}/${id}`),
  );
  return (
    <>
      <form
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          if (photo) form.set("photo", photo, "foto");
          if (photo === null) form.set("removePhoto", "on");
          run(form);
        }}
        className="grid grid-cols-[minmax(0,1fr)] gap-4"
      >
        <section className={`${panel} grid gap-4`}>
          <h2 className={heading}>Data barang</h2>
          <PhotoInput
            saved={{
              name: item?.name ?? "",
              category,
              photo: item?.photo ?? null,
            }}
            photo={photo}
            onChange={setPhoto}
          />
          <div className="grid items-start gap-3 md:grid-cols-2">
            <TextField
              label="Nama barang atau fasilitas"
              name="name"
              defaultValue={item?.name}
              placeholder="Contoh: Laptop Lenovo"
              maxLength={100}
              autoComplete="off"
              required
            />
            <SelectField
              label="Kategori"
              name="category"
              value={category}
              options={Object.entries(CATEGORIES).map(([value, label]) => ({
                value,
                label,
              }))}
              onChange={(event) =>
                setCategory(event.target.value as FacilityCategory)
              }
            />
          </div>
          <FieldInputs
            prefix="item"
            fields={ITEM_FIELDS}
            values={item?.details ?? {}}
            today={today}
          />
        </section>
        <Units item={item} category={category} today={today} />
        <section className={`${panel} grid gap-4`}>
          <div>
            <h2 className={heading}>Pembelian dan catatan</h2>
            <p className="text-[15px] text-muted">
              Boleh kosong. Hanya HR yang bisa melihatnya.
            </p>
          </div>
          <FieldInputs
            prefix="item"
            fields={PURCHASE_FIELDS}
            values={item?.details ?? {}}
            today={today}
          />
        </section>
        <FormFooter
          backHref={item ? `${LIST}/${item.id}` : LIST}
          isPending={isPending}
          error={error}
        />
      </form>
      {item && (
        <div className="grid justify-items-start border-t border-line pt-5">
          <DeleteUnit
            label="Hapus barang"
            warning="Barang ini dan semua unitnya hilang dari daftar. Riwayat peminjamannya tetap ada."
            action={() => deleteItemAction(item.id)}
            onDone={() => router.replace(LIST)}
          />
        </div>
      )}
    </>
  );
}

function PhotoInput({
  saved,
  photo,
  onChange,
}: {
  saved: { name: string; category: FacilityCategory; photo: string | null };
  photo: Blob | null | undefined;
  onChange: (photo: Blob | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const shown = photo === undefined ? saved.photo : photo && preview;

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  async function pick(file: File) {
    setError("");
    try {
      const small = await shrinkImage(file, 1280);
      setPreview(URL.createObjectURL(small));
      onChange(small);
    } catch {
      setError("Foto itu tidak bisa dibaca. Pakai PNG, JPG, atau WebP.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <ItemPhoto
        item={{ ...saved, photo: shown }}
        className="size-28 rounded-[28px]"
        iconSize={44}
      />
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label="Foto barang"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void pick(file);
        }}
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={buttons.soft}
        >
          <Icon name="camera" size={20} />
          {shown ? "Ganti foto" : "Tambah foto"}
        </button>
        {shown && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className={buttons.danger}
          >
            Hapus foto
          </button>
        )}
      </div>
      <p role="alert" className="w-full text-sm text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}

const newUnit = (condition = "good"): Row => ({ unit_condition: condition });

/** Barang lama sudah punya stok, jadi baris kosongnya disiapkan sejumlah itu. */
const unitRows = (item?: ItemDetail): Row[] => {
  if (!item) return [newUnit()];
  if (item.units.length === 0) {
    return Array.from({ length: Math.min(item.stock, MAX_UNITS) }, () =>
      newUnit(item.condition),
    );
  }
  return item.units.map((unit) => ({
    id: unit.id,
    unit_number: unit.number,
    serial_number: unit.serial,
    color: unit.color,
    unit_condition: unit.condition,
    holder: unit.holder?.name ?? null,
  }));
};

function Units({
  item,
  category,
  today,
}: {
  item?: ItemDetail;
  category: FacilityCategory;
  today: string;
}) {
  // `key` menjaga isian tetap di barisnya saat baris lain dihapus.
  const [rows, setRows] = useState(() =>
    unitRows(item).map((values, key) => ({ key, values })),
  );
  return (
    <section className={`${panel} grid gap-3`}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0">
          <h2 className={heading}>Unit barang</h2>
          <p className="text-[15px] text-muted">
            {category === "room"
              ? "Nomor barang wajib diisi. Serial number dan warna boleh kosong."
              : "Nomor barang, serial number, dan warna wajib diisi di setiap unit."}
          </p>
        </div>
        <b className="text-[15px]">Stok: {rows.length} unit</b>
      </div>
      {rows.map(({ key, values }, index) => {
        const name = `Unit ${index + 1}`;
        return (
          <div
            key={key}
            role="group"
            aria-label={name}
            className="grid gap-3 rounded-3xl border border-line p-4"
          >
            <input type="hidden" name="unit.id" value={values.id ?? ""} />
            <div className="flex min-h-11 items-center justify-between gap-3">
              <b>{name}</b>
              {values.holder ? (
                <span className="text-[13px] text-muted">
                  Dipinjam {values.holder}
                </span>
              ) : (
                rows.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Hapus ${name}`}
                    onClick={() =>
                      setRows((current) =>
                        current.filter((row) => row.key !== key),
                      )
                    }
                    className="grid size-11 place-items-center rounded-full bg-danger-soft text-danger transition hover:brightness-95"
                  >
                    <Icon name="trash" size={20} />
                  </button>
                )
              )}
            </div>
            <FieldInputs
              prefix="unit"
              fields={unitFields(category)}
              values={values}
              today={today}
            />
          </div>
        );
      })}
      {rows.length < MAX_UNITS && (
        <button
          type="button"
          onClick={() =>
            setRows((current) => [
              ...current,
              {
                key: Math.max(...current.map((row) => row.key)) + 1,
                values: newUnit(),
              },
            ])
          }
          className="flex h-12 items-center justify-center gap-2 rounded-[20px] border-2 border-dashed border-line font-bold transition hover:bg-tint"
        >
          <Icon name="plus" size={18} />
          Tambah unit
        </button>
      )}
    </section>
  );
}
