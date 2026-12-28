"use client";

import Image from "next/image";
import { useState } from "react";
import { BrandArc } from "@/components/ui/brand-arc";
import { TextField } from "@/components/ui/field";
import { IdCard } from "@/components/ui/id-card";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { ActionResult } from "@/types/admin";

export function LoginScreen({
  title,
  description,
  help,
  homePath,
  isOwner = false,
  action,
}: {
  title: string;
  description: string;
  help: string;
  homePath: string;
  /** Pemilik Dignity masuk hanya dengan PIN. */
  isOwner?: boolean;
  action: (form: FormData) => Promise<ActionResult>;
}) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const secret = isOwner ? "PIN" : "Password";
  const [showPassword, setShowPassword] = useState(false);
  const { run, isPending, error } = useServerAction(action, () => {
    // Muat ulang penuh, supaya password tidak tersisa di halaman.
    window.location.assign(homePath);
  });

  return (
    <main className="grid flex-1 grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <div className="relative overflow-hidden bg-brand px-6 py-12 lg:p-14">
        <BrandArc
          light="#1c66d6"
          dark="#083b93"
          className="top-24 -left-32 w-[820px] max-w-none"
        />
        <div className="relative lg:mt-8">
          <IdCard
            name={isOwner ? "Dignity" : name.trim() || "Nama kamu"}
            code={isOwner ? "PEMILIK" : code || "KODE"}
          />
        </div>
        <p className="absolute inset-x-14 bottom-12 hidden text-[46px] leading-[52px] font-bold tracking-tight text-white lg:block">
          Kelola tim dari satu tempat
        </p>
      </div>
      <div className="grid place-items-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[380px] animate-rise">
          <Image
            src="/images/logo.png"
            alt="Dignity HRIS"
            width={784}
            height={227}
            priority
            className="mb-7 h-auto w-52"
          />
          <h1 className="text-[32px] leading-10 font-bold tracking-tight">
            {title}
          </h1>
          <p className="mb-6 text-[15px] text-muted">{description}</p>
          <form
            method="post"
            onSubmit={(event) => {
              event.preventDefault();
              run(new FormData(event.currentTarget));
            }}
            className="grid gap-3"
          >
            {!isOwner && (
              <>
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
              </>
            )}
            <div className="relative [&_input]:pr-16">
              <TextField
                label={secret}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                {...(isOwner && {
                  inputMode: "numeric",
                  pattern: "[0-9]{4}",
                  maxLength: 4,
                  placeholder: "4 angka",
                  autoFocus: true,
                })}
                required
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={`Tampilkan ${secret}`}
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
          <p className="mt-6 text-center text-sm text-muted">{help}</p>
        </div>
      </div>
    </main>
  );
}
