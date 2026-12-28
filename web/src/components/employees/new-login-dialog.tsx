"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";
import type { NewLogin } from "@/types/admin";

export function NewLoginDialog({
  title,
  login,
  onDone,
}: {
  title: string;
  login: NewLogin;
  onDone: () => void;
}) {
  const [copyNote, setCopyNote] = useState("");
  const rows = [
    ["Kode perusahaan", login.companyCode],
    ["Nama", login.name],
    ["Password", login.password],
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
      );
      setCopyNote("Data login tersalin");
    } catch {
      setCopyNote("Belum tersalin. Blok tulisannya, lalu salin manual.");
    }
  }

  return (
    <Dialog title={title} onClose={onDone}>
      <dl className="grid gap-3 rounded-[20px] bg-brand-navy p-5 text-white">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex flex-wrap items-center justify-between gap-x-4"
          >
            <dt className="text-sm text-[#c6d4ef]">{label}</dt>
            <dd
              className={
                label === "Password"
                  ? "text-2xl font-bold tracking-wider select-all"
                  : "text-lg font-bold wrap-break-word"
              }
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="rounded-2xl bg-warning-soft px-4 py-3.5 text-sm text-warning">
        Password hanya tampil sekali. Berikan langsung ke orangnya, lalu minta
        diganti lewat aplikasi.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={copy} className={buttons.primary}>
          <Icon name="copy" size={20} />
          Salin data login
        </button>
        <button type="button" onClick={onDone} className={buttons.soft}>
          Selesai
        </button>
      </div>
      <p role="status" className="text-center text-sm text-muted empty:hidden">
        {copyNote}
      </p>
    </Dialog>
  );
}
