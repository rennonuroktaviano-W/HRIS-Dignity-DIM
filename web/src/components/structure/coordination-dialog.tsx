"use client";

import { useState } from "react";
import { saveCoordinationAction } from "@/app/(admin)/struktur/actions";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { SelectField } from "@/components/ui/select-field";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { OrgData, OrgEnd } from "@/types/structure";

const TYPES = [
  { value: "person", label: "Orang" },
  { value: "division", label: "Divisi" },
] as const;

export function CoordinationDialog({
  from,
  data,
  onClose,
}: {
  /** Sudah terisi kalau dibuka dari panel orang atau divisi. */
  from?: OrgEnd;
  data: OrgData;
  onClose: () => void;
}) {
  const save = useServerAction(saveCoordinationAction, onClose);
  return (
    <Dialog title="Tambah garis koordinasi" onClose={onClose}>
      <p className="text-[15px] text-muted">
        Garis putus-putus ini menunjukkan ke siapa hasil kerja juga dilaporkan.
        Atasannya tidak berubah.
      </p>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.run(new FormData(event.currentTarget));
        }}
      >
        <EndField side="from" title="Dari" initial={from} data={data} />
        <EndField side="to" title="Melapor ke" data={data} />
        <TextField
          label="Untuk urusan apa"
          name="note"
          placeholder="Contoh: Biaya server"
          hint="Boleh kosong."
          maxLength={60}
          autoComplete="off"
        />
        <div className="flex flex-wrap items-center gap-3">
          <SaveBar
            label="Tambah garis"
            savedNote=""
            isPending={save.isPending}
            error={save.error}
          />
          <button type="button" onClick={onClose} className={buttons.soft}>
            Batal
          </button>
        </div>
      </form>
    </Dialog>
  );
}

/** Memilih satu orang atau satu divisi. */
function EndField({
  side,
  title,
  initial,
  data,
}: {
  side: "from" | "to";
  title: string;
  initial?: OrgEnd;
  data: OrgData;
}) {
  const [type, setType] = useState(initial?.type ?? "person");
  const options =
    type === "person"
      ? data.people.map(({ id, name, position }) => ({
          value: id,
          label: `${name}, ${position}`,
        }))
      : data.divisions.map(({ id, name }) => ({ value: id, label: name }));
  return (
    <fieldset className="grid gap-2">
      <legend className="sr-only">{title}</legend>
      <div className="flex gap-2">
        {TYPES.map(({ value, label }) => (
          <label
            key={value}
            className="flex h-11 flex-1 cursor-pointer items-center gap-2.5 rounded-full bg-field px-4 text-[15px] font-semibold has-checked:bg-highlight has-focus-visible:outline-3 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name={`${side}Type`}
              value={value}
              checked={type === value}
              onChange={() => setType(value)}
            />
            {label}
          </label>
        ))}
      </div>
      <SelectField
        // Pilihannya berbeda untuk orang dan divisi.
        key={type}
        label={title}
        name={`${side}Id`}
        placeholder={type === "person" ? "Pilih orangnya" : "Pilih divisinya"}
        defaultValue={initial?.type === type ? initial.id : undefined}
        options={options}
        required
      />
    </fieldset>
  );
}
