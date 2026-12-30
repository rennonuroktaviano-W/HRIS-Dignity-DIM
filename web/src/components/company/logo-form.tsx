"use client";

import { useRef, useState } from "react";
import { saveLogoAction } from "@/app/(admin)/kantor/actions";
import { buttons, heading, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import { shrinkImage } from "@/utils/shrink-image";
import { CompanyLogo } from "./company-logo";

const MAX_SIDE = 480;

export function LogoForm({ src, name }: { src: string | null; name: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState("");
  const [note, setNote] = useState("");
  const { run, isPending, error } = useServerAction(saveLogoAction, () =>
    setNote("Logo tersimpan"),
  );

  async function send(file: File) {
    setNote("");
    setFileError("");
    try {
      const form = new FormData();
      form.set("logo", await shrinkImage(file, MAX_SIDE), "logo");
      run(form);
    } catch {
      setFileError("Foto itu tidak bisa dibaca. Pakai PNG, JPG, atau WebP.");
    }
  }

  return (
    <section className={`${panel} flex flex-wrap items-center gap-5`}>
      <CompanyLogo
        src={src}
        name={name}
        className="size-28 rounded-[28px] p-3"
      />
      <div className="min-w-0 flex-1 basis-56">
        <h2 className={heading}>Logo perusahaan</h2>
        <p className="text-[15px] text-muted">
          Tampil di web admin dan aplikasi karyawan. Paling bagus PNG dengan
          latar transparan.
        </p>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label="File logo"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void send(file);
        }}
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={isPending}
          onClick={() => input.current?.click()}
          className={buttons.primary}
        >
          {isPending ? "Menyimpan..." : src ? "Ganti logo" : "Pilih logo"}
        </button>
        {src && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setNote("");
              setFileError("");
              run(new FormData());
            }}
            className={buttons.soft}
          >
            Hapus logo
          </button>
        )}
      </div>
      {fileError || error ? (
        <p role="alert" className="w-full text-sm text-danger">
          {fileError || error}
        </p>
      ) : (
        <p
          role="status"
          className="w-full text-sm font-semibold text-success empty:hidden"
        >
          {src && note}
        </p>
      )}
    </section>
  );
}
