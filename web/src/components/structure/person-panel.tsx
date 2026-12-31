"use client";

import { useState, type ReactNode } from "react";
import { savePlacementAction } from "@/app/(admin)/struktur/actions";
import { CheckField, TextField } from "@/components/ui/field";
import Link from "@/components/ui/link";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { SaveBar } from "@/components/ui/save-bar";
import { SelectField } from "@/components/ui/select-field";
import { useServerAction } from "@/hooks/use-server-action";
import type { OrgData, OrgPerson } from "@/types/structure";
import { CoordinationField } from "./coordination-field";

const toOption = ({ id, name }: { id: number; name: string }) => ({
  value: id,
  label: name,
});

/** Tempat HR mengatur jabatan, divisi, atasan, dan koordinasi satu orang. */
export function PersonPanel({
  person,
  isHead,
  data,
  onClose,
  children,
}: {
  person: OrgPerson;
  isHead: boolean;
  data: OrgData;
  onClose: () => void;
  /** Bagian tambahan di bawah formulir. */
  children: ReactNode;
}) {
  const [division, setDivision] = useState(String(person.divisionId ?? ""));
  const [willLead, setWillLead] = useState(isHead);
  const [note, setNote] = useState("");
  const save = useServerAction(savePlacementAction, () =>
    setNote("Tersimpan"),
  );
  const departments = data.departments.filter(
    ({ divisionId }) => String(divisionId ?? "") === division,
  );
  const managers = data.people.filter(({ id }) => id !== person.id);
  const headId = data.divisions.find(({ id }) => String(id) === division)?.headId;
  // BOD berada di atas divisi, jadi atasannya tetap dipilih HR.
  const head =
    willLead || person.boardLevel !== null
      ? undefined
      : managers.find(({ id }) => id === headId);
  const position = data.positions.find(
    ({ name }) => name.toLowerCase() === person.position.toLowerCase(),
  );

  return (
    <aside
      data-fixed
      role="dialog"
      aria-label={person.name}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="animate-pop absolute inset-x-3 bottom-3 z-10 grid max-h-[72%] cursor-default gap-4 overflow-y-auto floating rounded-[26px] p-5 sm:inset-x-auto sm:top-3 sm:right-3 sm:bottom-auto sm:max-h-[calc(100%-24px)] sm:w-86"
    >
      <div className="flex items-start gap-3">
        <PersonAvatar name={person.name} picture={person.picture} />
        <h2 className="min-w-0 flex-1 text-lg leading-6 font-bold wrap-break-word">
          {person.name}
        </h2>
        <button
          type="button"
          // Pengguna keyboard langsung berada di panel ini.
          autoFocus
          onClick={onClose}
          className="h-11 rounded-xl px-3 text-sm font-semibold text-primary hover:bg-tint"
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
          options={data.positions.map(toOption)}
        />
        <SelectField
          label="Divisi"
          name="divisionId"
          value={division}
          onChange={(event) => {
            setDivision(event.target.value);
            setWillLead(false);
          }}
          options={[
            { value: "", label: "Belum masuk divisi" },
            ...data.divisions.map(toOption),
          ]}
        />
        {!willLead && departments.length > 0 && (
          <SelectField
            // Pilihannya berbeda di setiap divisi.
            key={division}
            label="Departemen"
            name="departmentId"
            defaultValue={
              departments.some(({ id }) => id === person.departmentId)
                ? person.departmentId!
                : ""
            }
            options={[
              { value: "", label: "Belum masuk departemen" },
              ...departments.map(toOption),
            ]}
          />
        )}
        <CheckField
          label="Head divisi"
          name="isHead"
          hint="Menggantikan head yang sekarang"
          disabled={!division}
          checked={willLead}
          onChange={(event) => setWillLead(event.target.checked)}
        />
        {head ? (
          <>
            <TextField
              label="Atasan"
              name="headName"
              value={head.name}
              hint="Otomatis mengikuti head divisi, juga di aplikasi karyawan."
              readOnly
            />
            <input
              type="hidden"
              name="managerId"
              value={person.managerId ?? ""}
            />
          </>
        ) : (
          <SelectField
            label="Atasan"
            name="managerId"
            defaultValue={person.managerId ?? ""}
            hint="Tampil di profil aplikasi karyawan."
            options={[
              { value: "", label: "Tidak ada" },
              ...(person.managerId !== null &&
              !managers.some(({ id }) => id === person.managerId)
                ? [{ value: person.managerId, label: "Atasan nonaktif" }]
                : []),
              ...managers.map(toOption),
            ]}
          />
        )}
        <CoordinationField
          person={person}
          data={data}
          onRemove={() => setNote("")}
        />
        <SaveBar
          label="Simpan"
          savedNote={note}
          isPending={save.isPending}
          error={save.error}
        />
      </form>
      {children}
      <Link
        href={`/karyawan/${person.id}`}
        className="text-[15px] font-semibold text-primary underline"
      >
        Buka data karyawan
      </Link>
    </aside>
  );
}
