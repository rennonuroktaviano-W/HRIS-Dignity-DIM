"use client";

import { useState } from "react";
import {
  returnLoanAction,
  reviewLoanAction,
} from "@/app/(admin)/peminjaman/actions";
import { ReviewButtons } from "@/components/reviews/review-buttons";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { FacilityUnit, LoanStatus } from "@/types/facility";
import { HandOverButton } from "./hand-over-button";
import { RejectButton } from "./reject-button";

type Loan = {
  id: number;
  name: string;
  itemId: number;
  itemName: string;
  quantity: number;
  units: string | null;
  status: LoanStatus;
  isLate: 0 | 1;
};

/** Langkah berikutnya untuk satu peminjaman. */
export function LoanActions({
  loan,
  units,
}: {
  loan: Loan;
  /** Unit barangnya yang siap diserahkan. */
  units: FacilityUnit[];
}) {
  if (loan.status === "pending") {
    return (
      <ReviewButtons
        id={loan.id}
        subject={`pinjaman ${loan.itemName} untuk ${loan.name}`}
        action={reviewLoanAction}
      />
    );
  }
  if (loan.status === "approved") {
    return (
      <div className="flex flex-wrap gap-2">
        <HandOverButton loan={loan} units={units} />
        <RejectButton loan={loan} />
      </div>
    );
  }
  return <ReturnButton loan={loan} />;
}

function ReturnButton({ loan }: { loan: Loan }) {
  const [isAsking, setIsAsking] = useState(false);
  const { run, isPending, error } = useServerAction(returnLoanAction, () =>
    setIsAsking(false),
  );
  return (
    <>
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className={loan.isLate ? buttons.primary : buttons.soft}
      >
        <Icon name="check" size={18} />
        Terima kembali
      </button>
      {isAsking && (
        <ConfirmDialog
          title="Terima kembali?"
          text={`${loan.quantity} unit ${loan.itemName}${loan.units ? `, ${loan.units},` : ""} dari ${loan.name} sudah kembali. Stok yang tersedia bertambah.`}
          confirmLabel="Ya, terima kembali"
          isPending={isPending}
          error={error}
          onConfirm={() => run(loan.id)}
          onClose={() => setIsAsking(false)}
        />
      )}
    </>
  );
}
