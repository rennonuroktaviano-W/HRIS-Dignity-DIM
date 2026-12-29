"use client";

import { useState } from "react";
import {
  handOverLoanAction,
  returnLoanAction,
  reviewLoanAction,
} from "@/app/(admin)/peminjaman/actions";
import { ReviewButtons } from "@/components/reviews/review-buttons";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { LoanStatus } from "@/types/facility";
import { RejectButton } from "./reject-button";

type Loan = {
  id: number;
  name: string;
  itemName: string;
  quantity: number;
  status: LoanStatus;
  isLate: 0 | 1;
};

/** Langkah berikutnya untuk satu peminjaman. */
export function LoanActions({ loan }: { loan: Loan }) {
  if (loan.status === "pending") {
    return (
      <ReviewButtons
        id={loan.id}
        subject={`pinjaman ${loan.itemName} untuk ${loan.name}`}
        action={reviewLoanAction}
      />
    );
  }
  const isApproved = loan.status === "approved";
  return (
    <div className="flex flex-wrap gap-2">
      <StepButton
        loan={loan}
        action={isApproved ? handOverLoanAction : returnLoanAction}
        label={isApproved ? "Serahkan barang" : "Terima kembali"}
        text={
          isApproved
            ? `${loan.quantity} unit ${loan.itemName} diserahkan ke ${loan.name}. Stok yang tersedia berkurang.`
            : `${loan.quantity} unit ${loan.itemName} dari ${loan.name} sudah kembali. Stok yang tersedia bertambah.`
        }
        isMain={isApproved || loan.isLate === 1}
      />
      {isApproved && <RejectButton loan={loan} />}
    </div>
  );
}

function StepButton({
  loan,
  action,
  label,
  text,
  isMain,
}: {
  loan: Loan;
  action: typeof handOverLoanAction;
  label: string;
  text: string;
  isMain: boolean;
}) {
  const [isAsking, setIsAsking] = useState(false);
  const { run, isPending, error } = useServerAction(action, () =>
    setIsAsking(false),
  );
  return (
    <>
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className={isMain ? buttons.primary : buttons.soft}
      >
        <Icon name={loan.status === "approved" ? "arrow" : "check"} size={18} />
        {label}
      </button>
      {isAsking && (
        <ConfirmDialog
          title={`${label}?`}
          text={text}
          confirmLabel={`Ya, ${label.toLowerCase()}`}
          isPending={isPending}
          error={error}
          onConfirm={() => run(loan.id)}
          onClose={() => setIsAsking(false)}
        />
      )}
    </>
  );
}
