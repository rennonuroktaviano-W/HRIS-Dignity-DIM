"use client";

import { useState } from "react";
import { setClientActiveAction } from "@/app/(pemilik)/pemilik/klien/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

export function ClientActiveButton({
  id,
  name,
  isActive,
}: {
  id: number;
  name: string;
  isActive: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { run, isPending, error } = useServerAction(setClientActiveAction, () =>
    setIsOpen(false),
  );
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={isActive ? buttons.danger : buttons.primary}
      >
        {isActive ? "Nonaktifkan" : "Aktifkan lagi"}
      </button>
      {isOpen && (
        <ConfirmDialog
          title={isActive ? `Nonaktifkan ${name}?` : `Aktifkan ${name} lagi?`}
          text={
            isActive
              ? "HR dan semua karyawannya langsung keluar dan tidak bisa masuk. Bisa diaktifkan lagi kapan saja."
              : "HR dan karyawannya bisa masuk lagi dengan password terakhir."
          }
          confirmLabel={isActive ? "Ya, nonaktifkan" : "Ya, aktifkan"}
          isPending={isPending}
          error={error}
          onConfirm={() => run(id, !isActive)}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
