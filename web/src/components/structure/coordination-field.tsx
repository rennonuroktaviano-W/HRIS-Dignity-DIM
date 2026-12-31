"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { SelectField } from "@/components/ui/select-field";
import type { OrgData, OrgPerson } from "@/types/structure";

/**
 * Isian "Koordinasi kepada". Boleh siapa saja dan boleh lebih dari satu.
 * Perubahannya ikut tersimpan bersama formulir di luarnya.
 */
export function CoordinationField({
  person,
  data,
  onRemove,
}: {
  person: OrgPerson;
  data: OrgData;
  /** Menghapus baris tidak memicu `onChange` formulir di luarnya. */
  onRemove: () => void;
}) {
  const [added, setAdded] = useState<number[]>([]);
  const [removed, setRemoved] = useState<number[]>([]);
  const saved = data.coordinations.flatMap(({ id, from, to, note }) =>
    from.type === "person" && from.id === person.id && to.type === "person"
      ? [{ lineId: id, personId: to.id, note }]
      : [],
  );
  const kept = saved.filter(({ lineId }) => !removed.includes(lineId));
  // Setelah disimpan, pilihan baru sudah menjadi garis yang tersimpan.
  const fresh = added.filter((id) => !kept.some(({ personId }) => personId === id));
  const rows = [
    ...kept,
    ...fresh.map((personId) => ({ lineId: null, personId, note: null })),
  ];
  const options = data.people.filter(
    ({ id }) =>
      id !== person.id && !rows.some(({ personId }) => personId === id),
  );

  function pick(id: number) {
    const old = saved.find(({ personId }) => personId === id);
    // Memilih lagi orang yang baru dihapus cukup membatalkan hapusnya.
    if (old) setRemoved((ids) => ids.filter((item) => item !== old.lineId));
    else setAdded((ids) => [...ids, id]);
  }

  function remove(personId: number, lineId: number | null) {
    setAdded((ids) => ids.filter((id) => id !== personId));
    if (lineId !== null) setRemoved((ids) => [...ids, lineId]);
    onRemove();
  }

  return (
    <div className="grid gap-2">
      <SelectField
        label="Koordinasi kepada"
        name="coordinationPick"
        placeholder={rows.length > 0 ? "Tambah karyawan lain" : "Pilih karyawan"}
        hint="Garis putus-putus. Bebas pilih siapa saja, boleh lebih dari satu."
        value=""
        onChange={(event) => pick(Number(event.target.value))}
        options={options.map(({ id, name, position }) => ({
          value: id,
          label: `${name}, ${position}`,
        }))}
        hasSearch
      />
      {rows.length > 0 && (
        <ul aria-label="Koordinasi kepada" className="grid gap-2">
          {rows.map(({ lineId, personId, note }) => {
            const target = data.people.find(({ id }) => id === personId);
            if (!target) return null;
            return (
              <li
                key={personId}
                className="flex items-center gap-3 rounded-[20px] bg-canvas p-2.5"
              >
                <PersonAvatar name={target.name} picture={target.picture} />
                <p className="min-w-0 flex-1 text-[13px] leading-[18px]">
                  <b className="block text-[15px] wrap-break-word">
                    {target.name}
                  </b>
                  <span className="block text-muted">{target.position}</span>
                  {note && (
                    <span className="block font-semibold wrap-break-word text-coordination">
                      {note}
                    </span>
                  )}
                  {lineId === null && (
                    <span className="block font-semibold text-coordination">
                      Belum disimpan
                    </span>
                  )}
                </p>
                <button
                  type="button"
                  aria-label={`Hapus koordinasi kepada ${target.name}`}
                  onClick={() => remove(personId, lineId)}
                  className="grid size-11 shrink-0 place-items-center rounded-2xl bg-danger-soft text-danger hover:brightness-95"
                >
                  <Icon name="trash" size={20} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {fresh.map((id) => (
        <input key={id} type="hidden" name="addCoordination" value={id} />
      ))}
      {removed.map((id) => (
        <input key={id} type="hidden" name="removeCoordination" value={id} />
      ))}
    </div>
  );
}
