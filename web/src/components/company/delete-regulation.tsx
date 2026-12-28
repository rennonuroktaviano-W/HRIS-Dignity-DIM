"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteRegulationAction } from "@/app/(admin)/kantor/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

export function DeleteRegulation({ id, title }: { id: number; title: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { run, isPending, error } = useServerAction(
    deleteRegulationAction,
    () => router.replace("/kantor/peraturan"),
  );
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={buttons.danger}
      >
        Hapus
      </button>
      {isOpen && (
        <ConfirmDialog
          title={`Hapus ${title}?`}
          text="Peraturan ini hilang dari aplikasi karyawan dan tidak bisa dikembalikan."
          confirmLabel="Hapus"
          isPending={isPending}
          error={error}
          onConfirm={() => run(id)}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
