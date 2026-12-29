"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createEmployeeAction,
  updateEmployeeAction,
} from "@/app/(admin)/karyawan/actions";
import { ComboField } from "@/components/ui/combo-field";
import { DateField } from "@/components/ui/date-field";
import { CheckField, TextField } from "@/components/ui/field";
import Link from "@/components/ui/link";
import { SelectField } from "@/components/ui/select-field";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type {
  ActionResult,
  EmployeeDetail,
  NewLogin,
  Option,
} from "@/types/admin";
import { NewLoginDialog } from "./new-login-dialog";

const toOption = ({ id, name }: Option) => ({ value: id, label: name });

export function EmployeeForm({
  employee,
  offices,
  managers,
  positions,
  divisions,
}: {
  employee?: EmployeeDetail;
  offices: Option[];
  managers: Option[];
  positions: string[];
  divisions: string[];
}) {
  const router = useRouter();
  const [login, setLogin] = useState<NewLogin | null>(null);
  const save = (form: FormData): Promise<ActionResult<Partial<NewLogin>>> =>
    employee
      ? updateEmployeeAction(employee.id, form)
      : createEmployeeAction(form);
  const { run, isPending, error } = useServerAction(save, (result) => {
    if (employee) router.replace(`/karyawan/${employee.id}`);
    else setLogin(result as NewLogin);
  });

  return (
    <>
      <form
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          run(new FormData(event.currentTarget));
        }}
        className={`${panel} grid gap-4`}
      >
        <div className="grid items-start gap-3 md:grid-cols-2">
          <TextField
            label="Nama lengkap"
            name="name"
            defaultValue={employee?.name}
            maxLength={150}
            required
          />
          <TextField
            label="Nama untuk login"
            name="loginName"
            defaultValue={employee?.loginName ?? ""}
            disabled={employee?.loginName === null}
            maxLength={150}
            hint={
              employee?.loginName === null
                ? "Buat akunnya dulu di halaman detail."
                : employee
                  ? "Kalau diganti, beri tahu karyawannya."
                  : "Kosongkan kalau sama dengan nama lengkap."
            }
          />
          <TextField
            label="NIK karyawan, bukan NIK KTP"
            name="number"
            defaultValue={employee?.number}
            maxLength={30}
            required
          />
          <DateField
            label="Tanggal bergabung"
            name="joinedOn"
            defaultValue={employee?.joinedOn ?? ""}
          />
          <ComboField
            label="Jabatan"
            name="position"
            defaultValue={employee?.position}
            suggestions={positions}
            hint="Nama baru otomatis masuk daftar jabatan."
            maxLength={100}
            required
          />
          <ComboField
            label="Divisi"
            name="division"
            defaultValue={employee?.division}
            suggestions={divisions}
            hint="Nama baru otomatis masuk daftar divisi."
            maxLength={100}
            required
          />
          <SelectField
            label="Kantor"
            name="officeId"
            defaultValue={employee?.officeId ?? ""}
            options={[
              { value: "", label: "Kantor terdekat" },
              ...offices.map(toOption),
            ]}
          />
          <SelectField
            label="Atasan"
            name="managerId"
            defaultValue={employee?.managerId ?? ""}
            hint={
              employee?.head
                ? `Sekarang mengikuti head divisi, ${employee.head}. Pilihan ini dipakai kalau divisinya tidak punya head.`
                : "Kalau divisinya punya head di Struktur, atasannya otomatis head itu."
            }
            options={[
              { value: "", label: "Belum diatur" },
              ...managers.map(toOption),
            ]}
          />
          <CheckField
            label="Boleh absen dari luar kantor"
            name="canWorkOutside"
            hint="Untuk kerja lapangan atau dari rumah"
            defaultChecked={employee?.canWorkOutside}
          />
          <CheckField
            label="Akun HR"
            name="isHr"
            hint="Bisa masuk ke web admin ini"
            disabled={employee?.loginName === null}
            defaultChecked={employee?.isHr}
          />
        </div>
        <p role="alert" className="text-sm text-danger empty:hidden">
          {error}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isPending}
            className={buttons.primary}
          >
            {isPending
              ? "Menyimpan..."
              : employee
                ? "Simpan"
                : "Tambah karyawan"}
          </button>
          <Link
            href={employee ? `/karyawan/${employee.id}` : "/karyawan"}
            className={buttons.soft}
          >
            Batal
          </Link>
        </div>
      </form>
      {login && (
        <NewLoginDialog
          title={`${login.name} siap memakai aplikasi`}
          login={login}
          onDone={() => {
            setLogin(null);
            router.replace(`/karyawan/${login.employeeId}`);
          }}
        />
      )}
    </>
  );
}
