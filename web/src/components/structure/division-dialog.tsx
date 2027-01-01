"use client";

import type { ReactNode } from "react";
import {
  deleteDivisionAction,
  saveDivisionAction,
} from "@/app/(admin)/struktur/actions";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { SelectField } from "@/components/ui/select-field";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { OrgData, OrgDivision } from "@/types/structure";
import { DeleteUnit } from "./delete-unit";
import { MemberPicker } from "./member-picker";

export function DivisionDialog({
  division,
  data,
  onAddDepartment,
  onClose,
  children,
}: {
  /** Kosong berarti membuat divisi baru. */
  division?: OrgDivision;
  data: OrgData;
  onAddDepartment: () => void;
  onClose: () => void;
  /** Bagian tambahan di bawah formulir. */
  children: ReactNode;
}) {
  const save = useServerAction(saveDivisionAction, onClose);
  const names = new Map(data.divisions.map(({ id, name }) => [id, name]));
  // Yang belum punya divisi tampil lebih dulu.
  const candidates = data.people
    .filter(
      ({ divisionId, boardLevel }) =>
        !boardLevel && (!division || divisionId !== division.id),
    )
    .sort(
      (a, b) =>
        Number(a.divisionId !== null) - Number(b.divisionId !== null),
    );
  const people = [
    { value: "", label: "Belum ada" },
    ...data.people.map(({ id, name, position }) => ({
      value: id,
      label: `${name}, ${position}`,
    })),
  ];
  return (
    <Dialog
      title={division ? "Ubah divisi" : "Tambah divisi"}
      onClose={onClose}
    >
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.run(division?.id ?? null, new FormData(event.currentTarget));
        }}
      >
        <TextField
          label="Nama divisi"
          name="name"
          defaultValue={division?.name}
          placeholder="Contoh: Keuangan"
          maxLength={100}
          autoComplete="off"
          required
        />
        <SelectField
          label="Head divisi"
          name="headId"
          defaultValue={division?.headId ?? ""}
          hint="Otomatis masuk ke divisi ini."
          options={people}
        />
        <SelectField
          label="Head pengganti"
          name="deputyHeadId"
          defaultValue={division?.deputyHeadId ?? ""}
          hint="Menyetujui cuti dan izin saat head divisi tidak masuk. Boleh dari divisi lain."
          options={people}
        />
        <MemberPicker
          people={candidates}
          describe={({ divisionId }) =>
            divisionId === null ? "" : `, pindah dari ${names.get(divisionId)}`
          }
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
      {children}
      {division && (
        <div className="grid gap-3 border-t border-line pt-5">
          <button
            type="button"
            onClick={onAddDepartment}
            className={buttons.soft}
          >
            Tambah departemen di sini
          </button>
          <DeleteUnit
            label="Hapus divisi"
            warning="Departemen dan anggotanya tidak terhapus, tapi kembali ke kelompok Belum masuk divisi."
            action={() => deleteDivisionAction(division.id)}
            onDone={onClose}
          />
        </div>
      )}
    </Dialog>
  );
}
