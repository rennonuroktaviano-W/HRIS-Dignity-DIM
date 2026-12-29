"use client";

import { useState } from "react";
import {
  deleteItemAction,
  saveItemAction,
} from "@/app/(admin)/peminjaman/actions";
import { DeleteUnit } from "@/components/structure/delete-unit";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { NumberField } from "@/components/ui/number-field";
import { SaveBar } from "@/components/ui/save-bar";
import { SelectField } from "@/components/ui/select-field";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { FacilityItem } from "@/types/facility";
import { CATEGORIES, CONDITIONS, MAX_STOCK } from "@/utils/facility";

/** Tombol ubah di kartu barang, atau tombol tambah kalau barangnya kosong. */
export function ItemButton({ item }: { item?: FacilityItem }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      {item ? (
        <button
          type="button"
          aria-label={`Ubah ${item.name}`}
          onClick={() => setIsOpen(true)}
          className="grid size-11 place-items-center rounded-2xl bg-surface transition hover:bg-highlight-soft"
        >
          <Icon name="edit" size={20} />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={buttons.primary}
        >
          <Icon name="plus" size={20} />
          Tambah barang
        </button>
      )}
      {isOpen && <ItemDialog item={item} onClose={() => setIsOpen(false)} />}
    </>
  );
}

function ItemDialog({
  item,
  onClose,
}: {
  item?: FacilityItem;
  onClose: () => void;
}) {
  const [stock, setStock] = useState(String(item?.stock ?? 1));
  const save = useServerAction(saveItemAction, onClose);
  return (
    <Dialog title={item ? "Ubah barang" : "Tambah barang"} onClose={onClose}>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.run(item?.id ?? null, new FormData(event.currentTarget));
        }}
      >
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
          defaultValue={item?.category}
          options={Object.entries(CATEGORIES).map(([value, label]) => ({
            value,
            label,
          }))}
        />
        <NumberField
          label="Jumlah stok"
          name="stock"
          value={stock}
          min={1}
          max={MAX_STOCK}
          hint="Jumlah asli, termasuk yang sedang dipinjam."
          required
          onChange={(event) => setStock(event.target.value)}
        />
        <SelectField
          label="Kondisi"
          name="condition"
          defaultValue={item?.condition}
          hint="Barang yang rusak tidak bisa dipinjam."
          options={Object.entries(CONDITIONS).map(([value, { label }]) => ({
            value,
            label,
          }))}
        />
        <div className="flex flex-wrap items-center gap-3">
          <SaveBar
            label="Simpan"
            savedNote=""
            isPending={save.isPending}
            error={save.error}
          />
          <button type="button" onClick={onClose} className={buttons.soft}>
            Batal
          </button>
        </div>
      </form>
      {item && (
        <div className="grid border-t border-line pt-5">
          <DeleteUnit
            label="Hapus barang"
            warning="Barang ini hilang dari daftar. Riwayat peminjamannya tetap ada."
            action={() => deleteItemAction(item.id)}
            onDone={onClose}
          />
        </div>
      )}
    </Dialog>
  );
}
