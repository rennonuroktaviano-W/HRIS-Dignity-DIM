"use client";

import { useState } from "react";
import { deleteClientAction } from "@/app/(pemilik)/pemilik/klien/actions";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

export function DeleteClientButton({
  id,
  name,
  code,
  employees,
}: {
  id: number;
  name: string;
  code: string;
  employees: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const { run, isPending, error } = useServerAction(deleteClientAction);

  function close() {
    setIsOpen(false);
    setTyped("");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={buttons.danger}
      >
        Hapus
      </button>
      {isOpen && (
        <Dialog title={`Hapus ${name}?`} onClose={close}>
          <p className="rounded-2xl bg-danger-soft px-4 py-3.5 text-sm text-danger">
            {employees} karyawan aktif, semua akun, absen, cuti, pengumuman, dan
            fotonya terhapus permanen. Tidak bisa dikembalikan.
          </p>
          <form
            method="post"
            onSubmit={(event) => {
              event.preventDefault();
              run(id, typed);
            }}
            className="grid gap-4"
          >
            <TextField
              label={`Ketik ${code} untuk menghapus`}
              name="confirmCode"
              value={typed}
              onChange={(event) => setTyped(event.target.value.toUpperCase())}
              autoComplete="off"
              spellCheck={false}
              maxLength={20}
              required
            />
            <p role="alert" className="text-sm text-danger empty:hidden">
              {error}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="submit"
                disabled={isPending || typed.trim() !== code.toUpperCase()}
                className={buttons.danger}
              >
                {isPending ? "Menghapus..." : "Hapus permanen"}
              </button>
              <button type="button" onClick={close} className={buttons.soft}>
                Batal
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
