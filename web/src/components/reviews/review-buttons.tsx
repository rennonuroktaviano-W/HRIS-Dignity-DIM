"use client";

import { useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { ActionResult, Decision } from "@/types/admin";

export function ReviewButtons({
  id,
  subject,
  action,
  approvalField,
}: {
  id: number;
  /** Misalnya "cuti Budi Santoso". */
  subject: string;
  action: (
    id: number,
    decision: Decision,
    note: string,
    form: FormData,
  ) => Promise<ActionResult<object>>;
  /** Isian tambahan saat menyetujui. */
  approvalField?: ReactNode;
}) {
  const [decision, setDecision] = useState<Decision | null>(null);
  const { run, isPending, error } = useServerAction(action, () =>
    setDecision(null),
  );
  const isApproval = decision === "approved";

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setDecision("approved")}
          className={buttons.primary}
        >
          Setujui
        </button>
        <button
          type="button"
          onClick={() => setDecision("rejected")}
          className={buttons.danger}
        >
          Tolak
        </button>
      </div>
      {decision && (
        <Dialog
          title={`${isApproval ? "Setujui" : "Tolak"} ${subject}?`}
          onClose={() => setDecision(null)}
        >
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              run(id, decision, String(form.get("note")), form);
            }}
          >
            {isApproval && approvalField}
            <TextField
              label={isApproval ? "Catatan (opsional)" : "Alasan penolakan"}
              name="note"
              maxLength={500}
              required={!isApproval}
              hint="Keputusan tidak bisa diubah setelah disimpan."
            />
            <p role="alert" className="text-sm text-danger empty:hidden">
              {error}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="submit"
                disabled={isPending}
                className={isApproval ? buttons.primary : buttons.danger}
              >
                {isPending
                  ? "Menyimpan..."
                  : isApproval
                    ? "Ya, setujui"
                    : "Ya, tolak"}
              </button>
              <button
                type="button"
                onClick={() => setDecision(null)}
                className={buttons.soft}
              >
                Batal
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
