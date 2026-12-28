"use client";

import { useState } from "react";
import { copyTargetsAction } from "@/app/(admin)/layanan/actions";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

export function CopyTargetsButton({
  period,
  from,
}: {
  period: string;
  /** Nama bulan sebelumnya. */
  from: string;
}) {
  const [note, setNote] = useState("");
  const { run, isPending, error } = useServerAction(
    copyTargetsAction,
    ({ copied }) =>
      setNote(
        copied > 0 ? `${copied} target disalin` : `Tidak ada target baru`,
      ),
  );
  return (
    <div className="grid justify-items-end gap-1">
      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          setNote("");
          run(period);
        }}
        className={`${buttons.soft} bg-white`}
      >
        {isPending ? "Menyalin" : `Salin target ${from}`}
      </button>
      <p
        role="status"
        className={`text-sm font-semibold empty:hidden ${error ? "text-danger" : "text-success"}`}
      >
        {error || note}
      </p>
    </div>
  );
}
