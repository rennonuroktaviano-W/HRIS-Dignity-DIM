"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createEmployeeAction,
  updateEmployeeAction,
} from "@/app/(admin)/karyawan/actions";
import { CheckField, SelectField, TextField } from "@/components/ui/field";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type {
  ActionResult,
  EmployeeDetail,
  NewLogin,
  Option,
} from "@/types/admin";
import { NewLoginDialog } from "./new-login-dialog";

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
          <TextField
            label="Tanggal bergabung"
            name="joinedOn"
            type="date"
            defaultValue={employee?.joinedOn ?? ""}
          />
          <TextField
            label="Jabatan"
            name="position"
            defaultValue={employee?.position}
            list="positions"
            autoComplete="off"
            hint="Nama baru otomatis masuk daftar jabatan."
            maxLength={100}
            required
          />
          <TextField
            label="Divisi"
            name="division"
            defaultValue={employee?.division}
            list="divisions"
            autoComplete="off"
            hint="Nama baru otomatis masuk daftar divisi."
            maxLength={100}
            required
          />
          <datalist id="positions">
            {positions.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <datalist id="divisions">
            {divisions.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <SelectField
            label="Kantor"
            name="officeId"
            defaultValue={employee?.officeId ?? ""}
          >
            <option value="">Kantor terdekat</option>
            {offices.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Atasan"
            name="managerId"
            defaultValue={employee?.managerId ?? ""}
          >
            <option value="">Belum diatur</option>
            {managers.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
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
