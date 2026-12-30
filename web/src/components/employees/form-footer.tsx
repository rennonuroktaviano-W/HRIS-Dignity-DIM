import type { ReactNode } from "react";
import Link from "@/components/ui/link";
import { buttons } from "@/components/ui/styles";

/** Pesan salah beserta tombol simpan dan batal. */
export function FormFooter({
  backHref,
  isPending,
  error,
  children,
}: {
  backHref: string;
  isPending: boolean;
  error: string;
  children?: ReactNode;
}) {
  return (
    <div className="grid gap-3">
      <p role="alert" className="text-sm font-semibold text-danger empty:hidden">
        {error}
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isPending} className={buttons.primary}>
          {isPending ? "Menyimpan..." : "Simpan"}
        </button>
        <Link href={backHref} motion="close" className={buttons.soft}>
          Batal
        </Link>
        {children}
      </div>
    </div>
  );
}
