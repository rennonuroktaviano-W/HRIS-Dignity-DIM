"use client";

import { useState } from "react";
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

export function DivisionDialog({
  division,
  departmentId,
  data,
  onClose,
}: {
  /** Kosong berarti membuat divisi baru. */
  division?: OrgDivision;
  /** Departemen awal untuk divisi baru. */
  departmentId?: number;
  data: OrgData;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const save = useServerAction(saveDivisionAction, onClose);
  const names = new Map(data.divisions.map(({ id, name }) => [id, name]));
  // Yang belum punya divisi tampil lebih dulu.
  const candidates = data.people
    .filter(
      ({ divisionId }) => !division || divisionId !== division.id,
    )
    .sort(
      (a, b) =>
        Number(a.divisionId !== null) - Number(b.divisionId !== null),
    );
  const query = search.trim().toLowerCase();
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
          label="Departemen"
          name="departmentId"
          defaultValue={division?.departmentId ?? departmentId ?? ""}
          options={[
            { value: "", label: "Tanpa departemen" },
            ...data.departments.map(({ id, name }) => ({
              value: id,
              label: name,
            })),
          ]}
        />
        <SelectField
          label="Head divisi"
          name="headId"
          defaultValue={division?.headId ?? ""}
          hint="Otomatis masuk ke divisi ini."
          options={[
            { value: "", label: "Belum ada" },
            ...data.people.map(({ id, name, position }) => ({
              value: id,
              label: `${name}, ${position}`,
            })),
          ]}
        />
        {candidates.length > 0 && (
          <fieldset className="min-w-0">
            <legend className="font-bold">Masukkan anggota</legend>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              // Enter di pencarian tidak boleh menyimpan divisi.
              onKeyDown={(event) =>
                event.key === "Enter" && event.preventDefault()
              }
              aria-label="Cari anggota"
              placeholder="Cari nama"
              className="mt-2 h-12 w-full rounded-2xl bg-field px-4 placeholder:text-muted"
            />
            <div className="mt-2 grid max-h-52 thin-scroll gap-1 overflow-y-auto">
              {candidates.map((person) => (
                <label
                  key={person.id}
                  // Yang tidak cocok disembunyikan saja, supaya centangnya tetap.
                  hidden={!person.name.toLowerCase().includes(query)}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-canvas px-3 py-1.5 text-sm transition hover:bg-pale has-checked:bg-pale [&[hidden]]:hidden"
                >
                  <input
                    type="checkbox"
                    name="members"
                    value={person.id}
                    className="size-5"
                  />
                  <span className="min-w-0">
                    <b className="block">{person.name}</b>
                    <span className="text-xs text-muted">
                      {person.position}
                      {person.divisionId !== null &&
                        `, pindah dari ${names.get(person.divisionId)}`}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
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
      {division && (
        <div className="grid border-t border-segment pt-5">
          <DeleteUnit
            label="Hapus divisi"
            warning="Anggotanya tidak terhapus, tapi kembali ke kelompok Belum masuk divisi."
            action={() => deleteDivisionAction(division.id)}
            onDone={onClose}
          />
        </div>
      )}
    </Dialog>
  );
}
