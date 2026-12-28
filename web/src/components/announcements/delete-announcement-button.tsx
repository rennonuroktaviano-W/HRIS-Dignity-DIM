"use client";

import { useState } from "react";
import { deleteAnnouncementAction } from "@/app/(admin)/pengumuman/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

export function DeleteAnnouncementButton({
  id,
  title,
}: {
  id: number;
  title: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { run, isPending, error } = useServerAction(deleteAnnouncementAction);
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
          title="Hapus pengumuman?"
          text={`"${title}" hilang dari aplikasi semua karyawan dan tidak bisa dikembalikan.`}
          confirmLabel="Ya, hapus"
          isPending={isPending}
          error={error}
          onConfirm={() => run(id)}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
