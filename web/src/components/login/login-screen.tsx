"use client";

import { useState } from "react";
import { loginAction } from "@/app/login/actions";
import { TextField } from "@/components/ui/field";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import { LoginFrame } from "./login-frame";

export function LoginScreen({ version }: { version: string }) {
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { run, isPending, error } = useServerAction(loginAction, () => {
    // Muat ulang penuh, supaya password tidak tersisa di halaman.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/dashboard");
  });

  return (
    <LoginFrame
      title="Masuk sebagai HR"
      description="Pakai akun yang dibuatkan Dignity untuk kantormu."
      help="Lupa password? Hubungi HR lain atau tim Dignity"
      version={version}
    >
      <form
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          run(new FormData(event.currentTarget));
        }}
        className="grid gap-3 [--field:#fff]"
      >
        <TextField
          label="Kode perusahaan"
          icon="building"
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
          label="Username"
          icon="user"
          placeholder="Misalnya budi"
          name="name"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={150}
          required
        />
        <TextField
          label="Password"
          icon="lock"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          required
          action={
            <button
              type="button"
              aria-pressed={showPassword}
              aria-label="Tampilkan password"
              onClick={() => setShowPassword((shown) => !shown)}
              className="-mr-2 h-10 rounded-xl px-3 text-sm font-semibold text-primary"
            >
              {showPassword ? "Tutup" : "Lihat"}
            </button>
          }
        />
        <p role="alert" className="text-sm text-danger empty:hidden">
          {error}
        </p>
        <button
          type="submit"
          disabled={isPending}
          className={`${buttons.primary} mt-2 h-14 text-base`}
        >
          {isPending ? "Sebentar..." : "Masuk"}
        </button>
      </form>
    </LoginFrame>
  );
}
