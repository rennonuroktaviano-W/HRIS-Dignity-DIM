"use client";

import { useState } from "react";
import { reviewLoanAction } from "@/app/(admin)/peminjaman/actions";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

/** Membatalkan persetujuan selama barangnya belum diserahkan. */
export function RejectButton({
  loan,
}: {
  loan: { id: number; name: string; itemName: string };
}) {
  const [isAsking, setIsAsking] = useState(false);
  const { run, isPending, error } = useServerAction(reviewLoanAction, () =>
    setIsAsking(false),
  );
  return (
    <>
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className={buttons.danger}
      >
        Batalkan
      </button>
      {isAsking && (
        <Dialog
          title={`Batalkan pinjaman ${loan.itemName}?`}
          onClose={() => setIsAsking(false)}
        >
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              run(loan.id, "rejected", String(form.get("note")));
            }}
          >
            <TextField
              label="Alasan"
              name="note"
              maxLength={500}
              hint={`Dikirim ke ${loan.name} sebagai notifikasi.`}
              required
            />
            <p role="alert" className="text-sm text-danger empty:hidden">
              {error}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="submit"
                disabled={isPending}
                className={buttons.danger}
              >
                {isPending ? "Menyimpan..." : "Ya, batalkan"}
              </button>
              <button
                type="button"
                onClick={() => setIsAsking(false)}
                className={buttons.soft}
              >
                Tidak jadi
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
