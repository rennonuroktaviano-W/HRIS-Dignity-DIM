"use client";

import { useState } from "react";
import {
  deletePositionAction,
  savePositionAction,
} from "@/app/(admin)/struktur/actions";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { OrgPosition } from "@/types/structure";

const linkStyle =
  "h-11 rounded-xl px-3 text-sm font-semibold disabled:opacity-50";

export function PositionsDialog({
  positions,
  onClose,
}: {
  positions: OrgPosition[];
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const add = useServerAction(savePositionAction, () => {
    setName("");
    setNote("Jabatan tersimpan");
  });
  return (
    <Dialog title="Jabatan" onClose={onClose}>
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setNote("");
          add.run(null, name);
        }}
      >
        <TextField
          label="Jabatan baru"
          name="positionName"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Contoh: Supervisor"
          maxLength={100}
          autoComplete="off"
          required
        />
        <SaveBar
          label="Tambah jabatan"
          savedNote={note}
          isPending={add.isPending}
          error={add.error}
        />
      </form>
      <ul className="grid max-h-72 gap-2 overflow-y-auto">
        {positions.map((position) => (
          <PositionRow key={position.id} position={position} />
        ))}
      </ul>
      <button type="button" onClick={onClose} className={buttons.soft}>
        Tutup
      </button>
    </Dialog>
  );
}

function PositionRow({ position }: { position: OrgPosition }) {
  // Null berarti namanya tidak sedang diubah.
  const [draft, setDraft] = useState<string | null>(null);
  const save = useServerAction(savePositionAction, () => setDraft(null));
  const remove = useServerAction(deletePositionAction);
  return (
    <li className="rounded-2xl bg-canvas py-2 pr-2 pl-4">
      {draft === null ? (
        <div className="flex items-center gap-1">
          <p className="min-w-0 flex-1">
            <b className="block text-[15px] wrap-break-word">{position.name}</b>
            <span className="text-[13px] text-muted">
              {position.employees} karyawan
            </span>
          </p>
          <button
            type="button"
            onClick={() => setDraft(position.name)}
            aria-label={`Ubah ${position.name}`}
            className={`${linkStyle} text-brand hover:bg-pale`}
          >
            Ubah
          </button>
          {position.employees === 0 && (
            <button
              type="button"
              disabled={remove.isPending}
              onClick={() => remove.run(position.id)}
              aria-label={`Hapus ${position.name}`}
              className={`${linkStyle} text-danger hover:bg-danger-soft`}
            >
              Hapus
            </button>
          )}
        </div>
      ) : (
        <form
          className="flex items-center gap-1"
          onSubmit={(event) => {
            event.preventDefault();
            save.run(position.id, draft);
          }}
        >
          <input
            autoFocus
            required
            maxLength={100}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label={`Nama baru ${position.name}`}
            className="h-11 min-w-0 flex-1 rounded-xl border border-segment bg-white px-3"
          />
          <button
            type="submit"
            disabled={save.isPending}
            className={`${linkStyle} text-brand hover:bg-pale`}
          >
            Simpan
          </button>
          <button
            type="button"
            onClick={() => setDraft(null)}
            className={`${linkStyle} hover:bg-pale`}
          >
            Batal
          </button>
        </form>
      )}
      <p role="alert" className="text-sm text-danger empty:hidden">
        {save.error || remove.error}
      </p>
    </li>
  );
}
