"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Dialog bawaan browser. Tampil selama komponen ini terpasang. */
export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(520px,calc(100vw-32px))] animate-rise rounded-[32px] bg-white p-6 text-brand-navy backdrop:bg-brand-navy/60 sm:p-8"
    >
      <div className="grid gap-5">
        <h2
          id="dialog-title"
          className="text-[26px] leading-8 font-bold tracking-tight"
        >
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
