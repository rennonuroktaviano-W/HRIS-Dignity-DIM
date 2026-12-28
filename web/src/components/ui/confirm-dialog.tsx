"use client";

import { Dialog } from "./dialog";
import { buttons } from "./styles";

export function ConfirmDialog({
  title,
  text,
  confirmLabel,
  isPending,
  error,
  onConfirm,
  onClose,
}: {
  title: string;
  text: string;
  confirmLabel: string;
  isPending: boolean;
  error: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="text-muted">{text}</p>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={isPending}
          onClick={onConfirm}
          className={buttons.primary}
        >
          {isPending ? "Sebentar..." : confirmLabel}
        </button>
        <button type="button" onClick={onClose} className={buttons.soft}>
          Batal
        </button>
      </div>
    </Dialog>
  );
}
