"use client";

import { useState } from "react";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { ActionResult } from "@/types/admin";

/** Tombol hapus yang bertanya sekali lagi di tempat yang sama. */
export function DeleteUnit({
  label,
  warning,
  action,
  onDone,
}: {
  label: string;
  warning: string;
  action: () => Promise<ActionResult>;
  onDone: () => void;
}) {
  const [isAsking, setIsAsking] = useState(false);
  const { run, isPending, error } = useServerAction(action, onDone);
  if (!isAsking) {
    return (
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className={buttons.danger}
      >
        {label}
      </button>
    );
  }
  return (
    <div className="grid gap-3 rounded-[18px] bg-danger-soft p-4">
      <p className="text-[15px] text-danger">{error || warning}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={() => run()}
          className={`${buttons.danger} bg-white`}
        >
          {isPending ? "Menghapus..." : "Ya, hapus"}
        </button>
        <button
          type="button"
          onClick={() => setIsAsking(false)}
          className={`${buttons.soft} bg-white`}
        >
          Tidak jadi
        </button>
      </div>
    </div>
  );
}
