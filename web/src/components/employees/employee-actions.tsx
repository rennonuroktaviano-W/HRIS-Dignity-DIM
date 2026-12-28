"use client";

import { useState } from "react";
import {
  resetPasswordAction,
  setActiveAction,
  setWorkOutsideAction,
} from "@/app/(admin)/karyawan/actions";
import { Dialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { NewLogin } from "@/types/admin";
import { NewLoginDialog } from "./new-login-dialog";

type Target = { id: number; name: string };

function ConfirmDialog({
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

export function ResetPasswordButton({
  id,
  name,
  hasAccount,
}: Target & { hasAccount: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [login, setLogin] = useState<NewLogin | null>(null);
  const { run, isPending, error } = useServerAction(
    resetPasswordAction,
    (result: NewLogin) => {
      setLogin(result);
      setIsOpen(false);
    },
  );
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={buttons.primary}
      >
        <Icon name="lock" size={20} />
        {hasAccount ? "Reset password" : "Buat akun"}
      </button>
      {isOpen && (
        <ConfirmDialog
          title={hasAccount ? "Buat password baru?" : "Buat akun?"}
          text={
            hasAccount
              ? `Password lama ${name} langsung tidak berlaku, dan semua perangkatnya keluar dari aplikasi.`
              : `${name} bisa masuk ke aplikasi dengan password baru.`
          }
          confirmLabel="Buat password"
          isPending={isPending}
          error={error}
          onConfirm={() => run(id)}
          onClose={() => setIsOpen(false)}
        />
      )}
      {login && (
        <NewLoginDialog
          title="Password baru sudah jadi"
          login={login}
          onDone={() => setLogin(null)}
        />
      )}
    </>
  );
}

export function WorkOutsideSwitch({
  id,
  isAllowed,
}: {
  id: number;
  isAllowed: boolean;
}) {
  const { run, isPending, error } = useServerAction(setWorkOutsideAction);
  return (
    <div className="grid justify-items-end gap-1">
      <button
        type="button"
        role="switch"
        aria-checked={isAllowed}
        aria-label="Boleh absen dari luar kantor"
        disabled={isPending}
        onClick={() => run(id, !isAllowed)}
        className={`relative h-8 w-14 rounded-full transition disabled:opacity-60 ${isAllowed ? "bg-brand" : "bg-[#7d8cab]"}`}
      >
        <span
          className={`absolute top-1 left-1 size-6 rounded-full bg-white transition ${isAllowed ? "translate-x-6" : ""}`}
        />
      </button>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}

export function ActiveButton({
  id,
  name,
  isActive,
}: Target & { isActive: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const { run, isPending, error } = useServerAction(setActiveAction, () =>
    setIsOpen(false),
  );
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={isActive ? buttons.danger : buttons.primary}
      >
        {isActive ? "Nonaktifkan" : "Aktifkan lagi"}
      </button>
      {isOpen && (
        <ConfirmDialog
          title={isActive ? `Nonaktifkan ${name}?` : `Aktifkan ${name} lagi?`}
          text={
            isActive
              ? "Akunnya langsung tidak bisa dipakai. Riwayatnya tetap tersimpan dan bisa diaktifkan lagi."
              : "Karyawan ini bisa masuk lagi dengan password terakhirnya."
          }
          confirmLabel={isActive ? "Nonaktifkan" : "Aktifkan"}
          isPending={isPending}
          error={error}
          onConfirm={() => run(id, !isActive)}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
