"use client";

import { useState } from "react";
import { saveProfileAction } from "@/app/(admin)/kantor/actions";
import { TextAreaField, TextField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { CompanyProfile } from "@/types/admin";

export function ProfileForm({ profile }: { profile: CompanyProfile }) {
  const [isSaved, setIsSaved] = useState(false);
  const { run, isPending, error } = useServerAction(saveProfileAction, () =>
    setIsSaved(true),
  );
  return (
    <form
      method="post"
      onChange={() => setIsSaved(false)}
      onSubmit={(event) => {
        event.preventDefault();
        run(new FormData(event.currentTarget));
      }}
      className={`${panel} grid gap-4`}
    >
      <div className="grid items-start gap-3 sm:grid-cols-2">
        <TextField
          label="Nama perusahaan"
          icon="building"
          name="name"
          defaultValue={profile.name}
          maxLength={150}
          required
        />
        <TextField
          label="Kode perusahaan"
          icon="lock"
          name="code"
          defaultValue={profile.code}
          hint="Hanya bisa diganti tim Dignity."
          disabled
        />
        <TextField
          label="Bidang usaha"
          icon="briefcase"
          name="industry"
          defaultValue={profile.industry ?? ""}
          placeholder="Contoh: Konstruksi"
          maxLength={100}
        />
        <TextField
          label="NPWP"
          icon="document"
          name="taxId"
          defaultValue={profile.taxId ?? ""}
          inputMode="numeric"
          placeholder="15 atau 16 angka"
          maxLength={30}
        />
        <TextField
          label="Telepon"
          icon="phone"
          name="phone"
          type="tel"
          defaultValue={profile.phone ?? ""}
          placeholder="Contoh: 021 1234567"
          maxLength={30}
        />
        <TextField
          label="Email"
          icon="mail"
          name="email"
          type="email"
          defaultValue={profile.email ?? ""}
          placeholder="Contoh: hr@perusahaan.co.id"
          maxLength={150}
        />
      </div>
      <TextField
        label="Website"
        name="website"
        defaultValue={profile.website ?? ""}
        placeholder="Contoh: perusahaan.co.id"
        maxLength={190}
        spellCheck={false}
      />
      <TextAreaField
        label="Alamat"
        name="address"
        defaultValue={profile.address ?? ""}
        placeholder="Jalan, kota, dan kode pos"
        rows={3}
        maxLength={500}
        hint="Kecuali bidang usaha dan NPWP, data ini tampil di profil aplikasi karyawan."
      />
      <SaveBar
        label="Simpan profil"
        savedNote={isSaved ? "Profil tersimpan" : ""}
        isPending={isPending}
        error={error}
      />
    </form>
  );
}
