"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createHrAction } from "@/app/(pemilik)/pemilik/hr/actions";
import { NewLoginDialog } from "@/components/employees/new-login-dialog";
import { SelectField, TextField } from "@/components/ui/field";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { NewLogin } from "@/types/admin";

export function HrForm({
  clients,
  clientId,
}: {
  clients: { id: number; name: string; code: string }[];
  /** Perusahaan yang langsung terpilih. */
  clientId?: number;
}) {
  const router = useRouter();
  const [login, setLogin] = useState<NewLogin | null>(null);
  const { run, isPending, error } = useServerAction(createHrAction, setLogin);

  return (
    <>
      <form
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          run(new FormData(event.currentTarget));
        }}
        className={`${panel} grid max-w-xl gap-4`}
      >
        <SelectField
          label="Perusahaan"
          name="companyId"
          defaultValue={clientId ?? ""}
          required
        >
          <option value="" disabled>
            Pilih perusahaan
          </option>
          {clients.map(({ id, name, code }) => (
            <option key={id} value={id}>
              {name} ({code})
            </option>
          ))}
        </SelectField>
        <TextField
          label="Nama HR"
          name="name"
          maxLength={150}
          hint="Dipakai untuk login. Passwordnya dibuat otomatis."
          required
        />
        <TextField
          label="NIK karyawan, bukan NIK KTP"
          name="number"
          maxLength={30}
          required
        />
        <p role="alert" className="text-sm text-danger empty:hidden">
          {error}
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={isPending} className={buttons.primary}>
            {isPending ? "Menyimpan..." : "Buat akun HR"}
          </button>
          <Link href="/pemilik/hr" className={buttons.soft}>
            Batal
          </Link>
        </div>
      </form>
      {login && (
        <NewLoginDialog
          title="Akun HR siap dipakai"
          login={login}
          onDone={() => {
            setLogin(null);
            router.replace("/pemilik/hr");
          }}
        />
      )}
    </>
  );
}
