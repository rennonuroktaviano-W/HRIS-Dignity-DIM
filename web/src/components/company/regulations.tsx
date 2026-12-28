"use client";

import { useRef, useState } from "react";
import {
  addRegulationAction,
  deleteRegulationAction,
} from "@/app/(admin)/kantor/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { SaveBar } from "@/components/ui/save-bar";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import { longDate } from "@/utils/format";

const MAX_BYTES = 8 * 1024 * 1024;

type Regulation = { id: number; title: string; size: number; addedAt: string };

const fileSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;

export function RegulationForm() {
  const input = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [note, setNote] = useState("");
  const { run, isPending, error } = useServerAction(addRegulationAction, () => {
    setTitle("");
    setFile(null);
    setNote("Dokumen tersimpan");
  });

  function choose(next: File) {
    setNote("");
    if (next.type !== "application/pdf") {
      setFileError("File harus berupa PDF.");
    } else if (next.size > MAX_BYTES) {
      setFileError("Ukuran PDF paling besar 8 MB.");
    } else {
      setFileError("");
      setFile(next);
      // Nama file jadi usulan nama dokumen.
      if (!title) setTitle(next.name.replace(/\.pdf$/i, "").slice(0, 150));
    }
  }

  return (
    <form
      className={`${panel} grid gap-4`}
      onSubmit={(event) => {
        event.preventDefault();
        setNote("");
        if (!file) {
          setFileError("Pilih file PDF.");
          return;
        }
        const form = new FormData();
        form.set("title", title);
        form.set("file", file);
        run(form);
      }}
    >
      <div>
        <h2 className="text-[19px] font-bold">Tambah dokumen</h2>
        <p className="mt-0.5 text-[15px] text-muted">
          Semua karyawan bisa membukanya di aplikasi.
        </p>
      </div>
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        aria-label="File PDF"
        className="hidden"
        onChange={(event) => {
          const next = event.target.files?.[0];
          event.target.value = "";
          if (next) choose(next);
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="grid min-h-32 place-items-center gap-2 rounded-[22px] border-2 border-dashed border-segment bg-canvas px-4 py-5 text-center transition hover:border-brand hover:bg-pale"
      >
        <span className="text-brand">
          <Icon name="document" size={32} />
        </span>
        <span className="min-w-0 max-w-full">
          <b className="block wrap-break-word">
            {file ? file.name : "Pilih file PDF"}
          </b>
          <span className="text-sm text-muted">
            {file ? fileSize(file.size) : "Paling besar 8 MB"}
          </span>
        </span>
      </button>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {fileError}
      </p>
      <TextField
        label="Nama dokumen"
        name="title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Contoh: Peraturan jam kerja"
        maxLength={150}
        autoComplete="off"
        required
      />
      <SaveBar
        label="Simpan dokumen"
        savedNote={note}
        isPending={isPending}
        error={error}
      />
    </form>
  );
}

export function RegulationList({
  regulations,
}: {
  regulations: Regulation[];
}) {
  const [target, setTarget] = useState<Regulation | null>(null);
  const { run, isPending, error } = useServerAction(
    deleteRegulationAction,
    () => setTarget(null),
  );
  return (
    <section className={panel}>
      <h2 className="mb-3 text-[19px] font-bold">Dokumen</h2>
      {regulations.length === 0 && (
        <p className="py-8 text-center text-muted">
          Belum ada dokumen peraturan.
        </p>
      )}
      <ul className="grid gap-2">
        {regulations.map((regulation) => (
          <li
            key={regulation.id}
            className="flex flex-wrap items-center gap-3 rounded-2xl bg-canvas p-3"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-pale text-brand">
              <Icon name="document" size={24} />
            </span>
            <p className="min-w-0 flex-1 basis-40">
              <b className="block wrap-break-word">{regulation.title}</b>
              <span className="text-[13px] text-muted">
                {fileSize(regulation.size)}, ditambah{" "}
                {longDate(regulation.addedAt.slice(0, 10))}
              </span>
            </p>
            <a
              href={`/kantor/peraturan/${regulation.id}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`Buka ${regulation.title}`}
              className={buttons.soft}
            >
              Buka
            </a>
            <button
              type="button"
              aria-label={`Hapus ${regulation.title}`}
              onClick={() => setTarget(regulation)}
              className={buttons.danger}
            >
              Hapus
            </button>
          </li>
        ))}
      </ul>
      {target && (
        <ConfirmDialog
          title={`Hapus ${target.title}?`}
          text="Dokumen ini hilang dari aplikasi karyawan dan tidak bisa dikembalikan."
          confirmLabel="Hapus"
          isPending={isPending}
          error={error}
          onConfirm={() => run(target.id)}
          onClose={() => setTarget(null)}
        />
      )}
    </section>
  );
}
