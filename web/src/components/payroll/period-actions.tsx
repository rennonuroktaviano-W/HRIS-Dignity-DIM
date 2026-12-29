"use client";

import { useState } from "react";
import {
  copyPayrollsAction,
  publishPayrollsAction,
} from "@/app/(admin)/layanan/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

/** Menerbitkan satu slip, atau semua yang belum terbit. */
export function PublishButton({
  period,
  employeeId,
  label,
  title,
}: {
  period: string;
  employeeId?: number;
  label: string;
  title: string;
}) {
  const [isAsking, setIsAsking] = useState(false);
  const { run, isPending, error } = useServerAction(publishPayrollsAction, () =>
    setIsAsking(false),
  );
  return (
    <>
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className={buttons.primary}
      >
        <Icon name="send" size={18} />
        {label}
      </button>
      {isAsking && (
        <ConfirmDialog
          title={title}
          text="Karyawan mendapat kabar di aplikasinya dan langsung bisa membuka slipnya."
          confirmLabel="Terbitkan"
          isPending={isPending}
          error={error}
          onConfirm={() => run(period, employeeId)}
          onClose={() => setIsAsking(false)}
        />
      )}
    </>
  );
}

export function CopyPayrollsButton({
  period,
  count,
}: {
  period: string;
  count: number;
}) {
  const [isAsking, setIsAsking] = useState(false);
  const { run, isPending, error } = useServerAction(copyPayrollsAction, () =>
    setIsAsking(false),
  );
  return (
    <>
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className={buttons.soft}
      >
        <Icon name="copy" size={18} />
        Salin dari periode lalu
      </button>
      {isAsking && (
        <ConfirmDialog
          title={`Salin gaji ${count} karyawan?`}
          text="Gaji, rekening, dan semua komponennya disalin untuk karyawan yang belum diatur. Slipnya belum terbit, jadi masih bisa kamu ubah."
          confirmLabel="Salin"
          isPending={isPending}
          error={error}
          onConfirm={() => run(period)}
          onClose={() => setIsAsking(false)}
        />
      )}
    </>
  );
}
