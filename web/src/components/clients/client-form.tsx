"use client";

import Link from "next/link";
import {
  createClientAction,
  updateClientAction,
} from "@/app/(pemilik)/pemilik/klien/actions";
import { SelectField, TextField } from "@/components/ui/field";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { Client } from "@/types/admin";
import { TIMEZONE_LABELS } from "@/utils/timezones";

export function ClientForm({ client }: { client?: Client }) {
  const { run, isPending, error } = useServerAction((form: FormData) =>
    client ? updateClientAction(client.id, form) : createClientAction(form),
  );

  return (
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
          <SelectField label="Zona waktu" name="timezone">
            {Object.entries(TIMEZONE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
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
          {isPending ? "Menyimpan..." : client ? "Simpan" : "Buat perusahaan"}
        </button>
        <Link
          href={client ? `/pemilik/klien/${client.id}` : "/pemilik/klien"}
          className={buttons.soft}
        >
          Batal
        </Link>
      </div>
    </form>
  );
}
