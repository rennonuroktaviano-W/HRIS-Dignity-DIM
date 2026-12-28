"use client";

import Link from "next/link";
import { useState } from "react";
import { savePlacementAction } from "@/app/(admin)/struktur/actions";
import { CheckField, SelectField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { useServerAction } from "@/hooks/use-server-action";
import type { OrgData, OrgPerson } from "@/types/structure";
import { Avatar } from "./avatar";

/** Tempat HR mengatur jabatan, divisi, dan atasan satu orang. */
export function PersonPanel({
  person,
  isHead,
  data,
  onClose,
}: {
  person: OrgPerson;
  isHead: boolean;
  data: OrgData;
  onClose: () => void;
}) {
  const [division, setDivision] = useState(String(person.divisionId ?? ""));
  const [willLead, setWillLead] = useState(isHead);
  const [note, setNote] = useState("");
  const save = useServerAction(savePlacementAction, () =>
    setNote("Tersimpan"),
  );
  const managers = data.people.filter(({ id }) => id !== person.id);
  const position = data.positions.find(
    ({ name }) => name.toLowerCase() === person.position.toLowerCase(),
  );

  return (
    <aside
      data-fixed
      role="dialog"
      aria-label={person.name}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="absolute inset-x-3 bottom-3 z-10 grid max-h-[72%] cursor-default gap-4 overflow-y-auto rounded-[26px] bg-white p-5 sm:inset-x-auto sm:top-3 sm:right-3 sm:bottom-auto sm:max-h-[calc(100%-24px)] sm:w-86"
    >
      <div className="flex items-start gap-3">
        <Avatar id={person.id} name={person.name} />
        <h2 className="min-w-0 flex-1 text-lg leading-6 font-bold wrap-break-word">
          {person.name}
        </h2>
        <button
          type="button"
          // Pengguna keyboard langsung berada di panel ini.
          autoFocus
          onClick={onClose}
          className="h-11 rounded-xl px-3 text-sm font-semibold text-brand hover:bg-field"
        >
          Tutup
        </button>
      </div>
      <form
        className="grid gap-3"
        onChange={() => setNote("")}
        onSubmit={(event) => {
          event.preventDefault();
          save.run(person.id, new FormData(event.currentTarget));
        }}
      >
        <SelectField
          label="Jabatan"
          name="positionId"
          defaultValue={position?.id}
        >
          {data.positions.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Divisi"
          name="divisionId"
          value={division}
          onChange={(event) => {
            setDivision(event.target.value);
            setWillLead(false);
          }}
        >
          <option value="">Belum masuk divisi</option>
          {data.divisions.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <CheckField
          label="Head divisi"
          name="isHead"
          hint="Menggantikan head yang sekarang"
          disabled={!division}
          checked={willLead}
          onChange={(event) => setWillLead(event.target.checked)}
        />
        <SelectField
          label="Atasan"
          name="managerId"
          defaultValue={person.managerId ?? ""}
          hint="Membentuk tim kecil kalau satu divisi."
        >
          <option value="">Tidak ada</option>
          {person.managerId !== null &&
            !managers.some(({ id }) => id === person.managerId) && (
              <option value={person.managerId}>Atasan nonaktif</option>
            )}
          {managers.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <SaveBar
          label="Simpan"
          savedNote={note}
          isPending={save.isPending}
          error={save.error}
        />
      </form>
      <Link
        href={`/karyawan/${person.id}`}
        className="text-[15px] font-semibold text-brand underline"
      >
        Buka data karyawan
      </Link>
    </aside>
  );
}
