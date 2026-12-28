"use client";

import { useState } from "react";
import {
  createClientAction,
  updateClientAction,
} from "@/app/(pemilik)/pemilik/klien/actions";
import { ThemeField } from "@/components/company/theme-field";
import { BrandPattern } from "@/components/ui/brand-pattern";
import { TextField } from "@/components/ui/field";
import Link from "@/components/ui/link";
import { SelectField } from "@/components/ui/select-field";
import { buttons, panel } from "@/components/ui/styles";
import { TimeField } from "@/components/ui/time-field";
import { useServerAction } from "@/hooks/use-server-action";
import type { Client } from "@/types/admin";
import type { ThemeName } from "@/utils/themes";
import { TIMEZONE_OPTIONS } from "@/utils/timezones";

export function ClientForm({ client }: { client?: Client }) {
  const [name, setName] = useState(client?.name ?? "");
  const [code, setCode] = useState(client?.code ?? "");
  const [theme, setTheme] = useState<ThemeName>(client?.theme ?? "daun");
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
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]"
    >
      <div className={`${panel} grid gap-5`}>
        <div className="grid items-start gap-3 md:grid-cols-2">
          <TextField
            label="Nama perusahaan"
            name="name"
            icon="building"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={150}
            required
          />
          <TextField
            label="Kode perusahaan"
            name="code"
            icon="lock"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            maxLength={20}
            autoCapitalize="characters"
            hint={
              client
                ? "Kalau diganti, semua karyawannya masuk dengan kode baru."
                : "Dipakai saat login. Contoh: MAJU-2026"
            }
            required
          />
          <TimeField
            label="Jam masuk"
            name="workStart"
            defaultValue={client?.workStart ?? "08:00"}
            required
          />
          <TimeField
            label="Jam pulang"
            name="workEnd"
            defaultValue={client?.workEnd ?? "17:00"}
            required
          />
          {!client && (
            <SelectField
              label="Zona waktu"
              name="timezone"
              options={TIMEZONE_OPTIONS}
            />
          )}
        </div>
        <ThemeField
          label={client ? "Warna aplikasi" : "Warna awal"}
          hint="HR bisa menggantinya nanti di menu Kantor."
          value={theme}
          onChange={setTheme}
        />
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
      </div>
      <div
        data-theme={theme}
        aria-hidden="true"
        className="relative hidden h-[480px] items-end overflow-hidden rounded-[36px] bg-deep p-5 xl:flex"
      >
        <BrandPattern seed={12} columns={6} rows={9} />
        <div className="relative w-full rounded-[26px] bg-highlight p-5 text-content">
          <p className="font-display text-2xl leading-7 font-bold wrap-break-word">
            {name || "Nama perusahaan"}
          </p>
          <p className="mt-1 text-sm font-semibold wrap-break-word">
            Kode login {code || "KODE"}
          </p>
        </div>
      </div>
    </form>
  );
}
