"use client";

import { useState } from "react";
import { loginAction } from "@/app/login/actions";
import { TextField } from "@/components/ui/field";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import { LoginFrame } from "./login-frame";

export function LoginScreen() {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { run, isPending, error } = useServerAction(loginAction, () => {
    // Muat ulang penuh, supaya password tidak tersisa di halaman.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/karyawan");
  });

  return (
    <LoginFrame
      card={{ name: name.trim() || "Nama kamu", code: code || "KODE" }}
      title="Masuk admin"
      description="Untuk HR perusahaan"
      help="Lupa password? Hubungi HR lain atau tim Dignity"
    >
      <form
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          run(new FormData(event.currentTarget));
        }}
        className="grid gap-3"
      >
        <TextField
          label="Kode perusahaan"
          placeholder="Kode dari tim Dignity"
          name="companyCode"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          autoComplete="organization"
          spellCheck={false}
          maxLength={20}
          required
        />
        <TextField
          label="Nama"
          placeholder="Nama lengkap"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="username"
          spellCheck={false}
          maxLength={150}
          required
        />
        <div className="relative [&_input]:pr-16">
          <TextField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            aria-pressed={showPassword}
            aria-label="Tampilkan password"
            onClick={() => setShowPassword((shown) => !shown)}
            className="absolute inset-y-1.5 right-2 rounded-xl px-3 text-sm font-semibold text-brand"
          >
            {showPassword ? "Tutup" : "Lihat"}
          </button>
        </div>
        <p role="alert" className="text-sm text-danger empty:hidden">
          {error}
        </p>
        <button
          type="submit"
          disabled={isPending}
          className={`${buttons.primary} mt-2 h-14`}
        >
          {isPending ? "Sebentar..." : "Masuk"}
        </button>
      </form>
    </LoginFrame>
  );
}
