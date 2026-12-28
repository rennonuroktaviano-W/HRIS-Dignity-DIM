import type { ReactNode } from "react";
import { BrandPattern } from "./brand-pattern";
import { PersonAvatar } from "./person-avatar";

/** Kartu yang sama dengan kartu karyawan di aplikasi. */
export function IdCard({
  name,
  text,
  photo,
  picture = (
    <PersonAvatar
      name={name}
      picture={photo}
      className="opened-picture size-24 rounded-[32px]"
    />
  ),
  children,
}: {
  name: string;
  text: string;
  /** Foto profil karyawan. */
  photo?: string | null;
  /** Gambar di atas nama. Bawaannya wajah. */
  picture?: ReactNode;
  /** Label di sudut kanan atas. */
  children?: ReactNode;
}) {
  return (
    <div className="relative flex min-h-80 flex-col justify-between gap-8 overflow-hidden rounded-[32px] bg-deep p-6 text-white">
      <BrandPattern seed={41} columns={7} rows={7} isQuiet />
      <div className="relative flex justify-end gap-1.5">{children}</div>
      <div className="relative">
        {picture}
        <p className="mt-4 w-fit rounded-xl bg-deep font-display text-[28px] leading-9 font-bold tracking-tight wrap-break-word">
          {name}
        </p>
        <p className="w-fit rounded-lg bg-deep text-[15px] font-semibold text-on-deep">
          {text}
        </p>
      </div>
    </div>
  );
}
