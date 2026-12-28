import type { ReactNode } from "react";
import type { ThemeName } from "@/utils/themes";

/** Bingkai HP untuk memperlihatkan tampilan di aplikasi karyawan. */
export function PhoneFrame({
  label,
  theme,
  children,
}: {
  label: string;
  /** Kosong berarti ikut warna halaman. */
  theme?: ThemeName;
  children: ReactNode;
}) {
  return (
    <figure className="mx-auto grid w-full max-w-[300px] gap-3">
      <div
        data-theme={theme}
        className="h-[580px] overflow-hidden rounded-[44px] border-8 border-content bg-canvas text-content"
      >
        {children}
      </div>
      <figcaption className="text-center text-sm text-muted">{label}</figcaption>
    </figure>
  );
}
