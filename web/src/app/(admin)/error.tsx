"use client";

import { buttons, panel } from "@/components/ui/styles";

export default function AdminError({ retry }: { retry: () => void }) {
  return (
    <section className={`${panel} grid justify-items-start gap-4`}>
      <h1 className="text-2xl font-bold">Halaman belum bisa dibuka</h1>
      <p className="text-muted">
        Server atau database sedang tidak bisa dihubungi. Coba lagi sebentar.
      </p>
      <button type="button" onClick={retry} className={buttons.primary}>
        Coba lagi
      </button>
    </section>
  );
}
