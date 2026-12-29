"use client";

import { reopenTicketAction } from "@/app/(admin)/layanan/actions";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

/** Pengganti kolom jawaban selama percakapan dikunci. */
export function TicketLocked({ id }: { id: number }) {
  const reopen = useServerAction(reopenTicketAction);
  return (
    <div className="grid gap-3 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-3 text-muted">
          <Icon name="lock" />
          Percakapan ini sudah dikunci.
        </p>
        <button
          type="button"
          disabled={reopen.isPending}
          onClick={() => reopen.run(id)}
          className={buttons.soft}
        >
          {reopen.isPending ? "Sebentar..." : "Buka kunci"}
        </button>
      </div>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {reopen.error}
      </p>
    </div>
  );
}
