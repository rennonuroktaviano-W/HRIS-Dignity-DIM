"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createClientAction,
  updateClientAction,
} from "@/app/(pemilik)/pemilik/klien/actions";
import { NewLoginDialog } from "@/components/employees/new-login-dialog";
import { SelectField, TextField } from "@/components/ui/field";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { ActionResult, Client, NewLogin } from "@/types/admin";
import { TIMEZONE_LABELS } from "./timezones";

type Created = NewLogin & { clientId: number };

export function ClientForm({ client }: { client?: Client }) {
  const router = useRouter();
  const [created, setCreated] = useState<Created | null>(null);
  const save = (form: FormData): Promise<ActionResult<Partial<Created>>> =>
    client ? updateClientAction(client.id, form) : createClientAction(form);
  const { run, isPending, error } = useServerAction(save, (result) => {
    if (!client) setCreated(result as Created);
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
            label="Nama perusahaan"
            name="name"
            defaultValue={client?.name}
            maxLength={150}
            required
          />
          <TextField
            label="Kode perusahaan"
            name="code"
            defaultValue={client?.code}
            maxLength={20}
            autoCapitalize="characters"
            hint={
              client
                ? "Kalau diganti, semua karyawannya masuk dengan kode baru."
                : "Dipakai saat login. Contoh: MAJU-2026"
            }
            required
          />
          <TextField
            label="Jam masuk"
            name="workStart"
            type="time"
            defaultValue={client?.workStart ?? "08:00"}
            required
          />
          <TextField
            label="Jam pulang"
            name="workEnd"
            type="time"
            defaultValue={client?.workEnd ?? "17:00"}
            required
          />
          {!client && (
            <>
              <SelectField label="Zona waktu" name="timezone">
                {Object.entries(TIMEZONE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </SelectField>
              <h2 className="mt-3 text-[19px] font-bold md:col-span-2">
                Akun HR pertama
              </h2>
              <TextField
                label="Nama HR"
                name="hrName"
                maxLength={150}
                hint="Dipakai untuk login. Passwordnya dibuat otomatis."
                required
              />
              <TextField
                label="NIK karyawan, bukan NIK KTP"
                name="hrNumber"
                maxLength={30}
                required
              />
            </>
          )}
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
            {isPending ? "Menyimpan..." : client ? "Simpan" : "Tambah klien"}
          </button>
          <Link
            href={client ? `/pemilik/klien/${client.id}` : "/pemilik/klien"}
            className={buttons.soft}
          >
            Batal
          </Link>
        </div>
      </form>
      {created && (
        <NewLoginDialog
          title="Klien baru siap dipakai"
          login={created}
          onDone={() => {
            setCreated(null);
            router.replace(`/pemilik/klien/${created.clientId}`);
          }}
        />
      )}
    </>
  );
}
