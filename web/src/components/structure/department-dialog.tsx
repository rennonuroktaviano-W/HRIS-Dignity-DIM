"use client";

import {
  deleteDepartmentAction,
  saveDepartmentAction,
} from "@/app/(admin)/struktur/actions";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { SelectField } from "@/components/ui/select-field";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { OrgData, OrgDepartment } from "@/types/structure";
import { DeleteUnit } from "./delete-unit";
import { MemberPicker } from "./member-picker";

export function DepartmentDialog({
  department,
  divisionId,
  data,
  onClose,
}: {
  /** Kosong berarti membuat departemen baru. */
  department?: OrgDepartment;
  /** Divisi awal untuk departemen baru. */
  divisionId?: number;
  data: OrgData;
  onClose: () => void;
}) {
  const save = useServerAction(saveDepartmentAction, onClose);
  const names = new Map(data.departments.map(({ id, name }) => [id, name]));
  const heads = new Set(data.divisions.map(({ headId }) => headId));
  const candidates = data.people
    .filter(
      ({ id, departmentId, boardLevel }) =>
        !boardLevel &&
        !heads.has(id) &&
        (!department || departmentId !== department.id),
    )
    // Yang belum punya departemen tampil lebih dulu.
    .sort(
      (a, b) =>
        Number(a.departmentId !== null) - Number(b.departmentId !== null),
    );
  return (
    <Dialog
      title={department ? "Ubah departemen" : "Tambah departemen"}
      onClose={onClose}
    >
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.run(department?.id ?? null, new FormData(event.currentTarget));
        }}
      >
        <TextField
          label="Nama departemen"
          name="name"
          defaultValue={department?.name}
          placeholder="Contoh: Administrasi"
          maxLength={100}
          autoComplete="off"
          required
        />
        <SelectField
          label="Divisi"
          name="divisionId"
          defaultValue={department?.divisionId ?? divisionId ?? ""}
          hint={
            department && "Kalau dipindah, semua anggotanya ikut pindah divisi."
          }
          options={[
            { value: "", label: "Belum masuk divisi" },
            ...data.divisions.map(({ id, name }) => ({
              value: id,
              label: name,
            })),
          ]}
        />
        <MemberPicker
          people={candidates}
          describe={({ departmentId }) =>
            departmentId === null ? "" : `, pindah dari ${names.get(departmentId)}`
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
      {department && (
        <div className="grid border-t border-segment pt-5">
          <DeleteUnit
            label="Hapus departemen"
            warning="Anggotanya tidak terhapus dan tetap di divisi yang sama."
            action={() => deleteDepartmentAction(department.id)}
            onDone={onClose}
          />
        </div>
      )}
    </Dialog>
  );
}
