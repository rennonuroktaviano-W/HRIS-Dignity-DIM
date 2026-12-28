"use client";

import { useState } from "react";
import { resetHrPasswordAction } from "@/app/(pemilik)/pemilik/hr/actions";
import { NewLoginDialog } from "@/components/employees/new-login-dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { NewLogin } from "@/types/admin";

export function ResetHrButton({ id, name }: { id: number; name: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [login, setLogin] = useState<NewLogin | null>(null);
  const { run, isPending, error } = useServerAction(
    resetHrPasswordAction,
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
        Reset password
      </button>
      {isOpen && (
        <ConfirmDialog
          title="Buat password baru?"
          text={`Password lama ${name} langsung tidak berlaku, dan semua perangkatnya keluar.`}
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
