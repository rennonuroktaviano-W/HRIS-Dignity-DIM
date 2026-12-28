"use client";

import { useState } from "react";
import {
  deleteDepartmentAction,
  saveDepartmentAction,
} from "@/app/(admin)/struktur/actions";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { OrgDepartment } from "@/types/structure";
import { DeleteUnit } from "./delete-unit";

export function DepartmentDialog({
  department,
  onAddDivision,
  onClose,
}: {
  /** Kosong berarti membuat departemen baru. */
  department?: OrgDepartment;
  onAddDivision: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(department?.name ?? "");
  const save = useServerAction(saveDepartmentAction, onClose);
  return (
    <Dialog
      title={department ? "Ubah departemen" : "Tambah departemen"}
      onClose={onClose}
    >
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.run(department?.id ?? null, name);
        }}
      >
        <TextField
          label="Nama departemen"
          name="departmentName"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Contoh: Operasional"
          maxLength={100}
          autoComplete="off"
          required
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
      {department && (
        <div className="grid gap-3 border-t border-segment pt-5">
          <button
            type="button"
            onClick={onAddDivision}
            className={buttons.soft}
          >
            Tambah divisi di sini
          </button>
          <DeleteUnit
            label="Hapus departemen"
            warning="Divisi di dalamnya tetap ada, langsung di bawah perusahaan."
            action={() => deleteDepartmentAction(department.id)}
            onDone={onClose}
          />
        </div>
      )}
    </Dialog>
  );
}
