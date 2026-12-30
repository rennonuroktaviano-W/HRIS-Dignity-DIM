"use client";

import { useRef, useState } from "react";
import {
  importEmployeesAction,
  previewImportAction,
} from "@/app/(admin)/karyawan/actions";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { SelectField } from "@/components/ui/select-field";
import { buttons, heading, list, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { useServerAction } from "@/hooks/use-server-action";
import type {
  ImportCandidate,
  ImportPerson,
  ImportPreview,
} from "@/types/employee-import";

/** Nomor baris Excel ke ID karyawan. Kosong berarti dilewati. */
type Picks = Record<number, number | null>;

export function ImportForm() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [picks, setPicks] = useState<Picks>({});
  const [saved, setSaved] = useState(0);

  const reading = useServerAction(previewImportAction, (result: ImportPreview) => {
    setPreview(result);
    setPicks(
      Object.fromEntries(
        result.people
          .filter((person) => person.matchedId === null)
          .map((person) => [person.row, person.suggestedId]),
      ),
    );
  });
  const saving = useServerAction(importEmployeesAction, (result: { saved: number }) =>
    setSaved(result.saved),
  );

  function read(picked: File) {
    const form = new FormData();
    form.set("file", picked);
    setFile(picked);
    setPreview(null);
    reading.run(form);
  }

  function save() {
    const form = new FormData();
    form.set("file", file!);
    form.set(
      "pairs",
      JSON.stringify(
        Object.entries(picks)
          .filter(([, id]) => id !== null)
          .map(([row, id]) => [Number(row), id]),
      ),
    );
    saving.run(form);
  }

  if (saved > 0) {
    return (
      <section className={`${panel} grid justify-items-start gap-4`}>
        <div role="status">
          <h2 className={heading}>Data {saved} karyawan sudah terisi</h2>
          <p className="text-muted">
            Yang masih kosong bisa diisi dari tombol Ubah di detail karyawan.
          </p>
        </div>
        <Link href="/karyawan" className={buttons.primary}>
          Lihat karyawan
        </Link>
      </section>
    );
  }

  const people = preview?.people ?? [];
  const unsure = people.filter((person) => person.matchedId === null);
  const matched = people.filter((person) => person.matchedId !== null);
  const total =
    matched.length + Object.values(picks).filter((id) => id !== null).length;

  return (
    <>
      <section className={`${panel} grid grid-cols-1 gap-4`}>
        <div>
          <h2 className={heading}>File Excel</h2>
          <p className="text-muted">
            Yang dibaca lembar ED-Active. Data yang sudah diisi di web tidak
            ditimpa.
          </p>
        </div>
        <input
          ref={input}
          type="file"
          accept=".xlsx"
          aria-label="File Excel"
          className="hidden"
          onChange={(event) => {
            const picked = event.target.files?.[0];
            event.target.value = "";
            if (picked) read(picked);
          }}
        />
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={reading.isPending || saving.isPending}
            onClick={() => input.current?.click()}
            className={preview ? buttons.soft : buttons.primary}
          >
            <Icon name="document" size={20} />
            {reading.isPending
              ? "Membaca..."
              : preview
                ? "Ganti file"
                : "Pilih file"}
          </button>
          {file && (
            <span className="max-w-full truncate text-muted">{file.name}</span>
          )}
        </div>
        <p role="alert" className="text-sm text-danger empty:hidden">
          {reading.error}
        </p>
      </section>

      {preview && (
        <>
          {unsure.length > 0 && (
            <section className={`${panel} grid grid-cols-1 gap-4`}>
              <div>
                <h2 className={heading}>Perlu dicek</h2>
                <p className="text-muted">
                  Namanya berbeda dengan yang di web. Pastikan orangnya sama,
                  karena data KTP dan gajinya ikut terisi.
                </p>
              </div>
              <ul className="grid grid-cols-1 gap-3">
                {unsure.map((person) => (
                  <PickRow
                    key={person.row}
                    person={person}
                    picked={picks[person.row]}
                    candidates={preview.candidates.filter(
                      ({ id }) =>
                        id === picks[person.row] ||
                        !Object.values(picks).includes(id),
                    )}
                    onPick={(id) => setPicks({ ...picks, [person.row]: id })}
                  />
                ))}
              </ul>
            </section>
          )}
          {matched.length > 0 && (
            <section className="grid gap-3">
              <h2 className={heading}>{matched.length} karyawan cocok</h2>
              <ul className={`${list.frame} ${list.body}`}>
                {matched.map((person) => (
                  <li
                    key={person.row}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3"
                  >
                    <PersonText person={person} />
                    <Tag tone="success">Cocok</Tag>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="grid gap-3">
            <p role="alert" className="text-sm font-semibold text-danger empty:hidden">
              {saving.error}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving.isPending || total === 0}
                onClick={save}
                className={buttons.primary}
              >
                {saving.isPending ? "Mengisi..." : `Isi data ${total} karyawan`}
              </button>
              <Link href="/karyawan" motion="close" className={buttons.soft}>
                Batal
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function PersonText({ person }: { person: ImportPerson }) {
  return (
    <div className="min-w-0">
      <b className="block wrap-break-word">{person.name}</b>
      <span className="block text-sm text-muted">{person.position}</span>
      {person.problems.length > 0 && (
        <span className="block text-sm text-warning">
          Cek di Excel: {person.problems.join(", ")}
        </span>
      )}
    </div>
  );
}

function PickRow({
  person,
  picked,
  candidates,
  onPick,
}: {
  person: ImportPerson;
  picked: number | null;
  candidates: ImportCandidate[];
  onPick: (id: number | null) => void;
}) {
  return (
    <li className="grid grid-cols-1 items-center gap-3 rounded-[22px] bg-surface p-4 sm:grid-cols-2">
      <PersonText person={person} />
      <SelectField
        label="Karyawan di web"
        name={`pair-${person.row}`}
        value={picked ?? ""}
        options={[
          { value: "", label: "Lewati" },
          ...candidates.map(({ id, name, number }) => ({
            value: id,
            label: `${name} (${number})`,
          })),
        ]}
        onChange={(event) => onPick(Number(event.target.value) || null)}
      />
    </li>
  );
}
