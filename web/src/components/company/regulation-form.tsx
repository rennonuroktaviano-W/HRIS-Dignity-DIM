"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { saveRegulationAction } from "@/app/(admin)/kantor/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DateField } from "@/components/ui/date-field";
import { TextAreaField, TextField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { SaveBar } from "@/components/ui/save-bar";
import { buttons, heading, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { Regulation } from "@/types/admin";
import { fileSize, roman } from "@/utils/format";
import { pdfProblem } from "@/utils/pdf";

type Article = { key: number; title: string; body: string };
type Chapter = { key: number; title: string; articles: Article[] };

let lastKey = 0;
const newArticle = (title = "", body = ""): Article => ({
  key: ++lastKey,
  title,
  body,
});
const newChapter = (title = "", articles = [newArticle()]): Chapter => ({
  key: ++lastKey,
  title,
  articles,
});

/** Susunan yang umum dipakai perusahaan. Isinya tetap ditulis HR. */
const OUTLINE: [string, string[]][] = [
  ["Ketentuan umum", ["Pengertian", "Ruang lingkup"]],
  ["Hubungan kerja", ["Penerimaan karyawan", "Masa percobaan"]],
  ["Waktu kerja", ["Hari dan jam kerja", "Absensi", "Kerja lembur"]],
  ["Cuti dan izin", ["Cuti tahunan", "Izin dan sakit"]],
  ["Tata tertib", ["Kewajiban karyawan", "Larangan"]],
  ["Sanksi", ["Surat peringatan", "Pemutusan hubungan kerja"]],
  ["Penutup", ["Masa berlaku"]],
];

const hasText = ({ title, articles }: Chapter) =>
  Boolean(title || articles.some((article) => article.title || article.body));

export function RegulationForm({ regulation }: { regulation?: Regulation }) {
  const router = useRouter();
  const [chapters, setChapters] = useState<Chapter[]>(
    () =>
      regulation?.chapters.map(({ title, articles }) =>
        newChapter(
          title,
          articles.map((article) => newArticle(article.title, article.body)),
        ),
      ) ?? [newChapter()],
  );
  const [file, setFile] = useState<File | null>(null);
  const [keepsFile, setKeepsFile] = useState(regulation?.size != null);
  const [removing, setRemoving] = useState<Chapter | null>(null);
  const { run, isPending, error } = useServerAction(
    saveRegulationAction,
    ({ regulationId }) => router.push(`/kantor/peraturan/${regulationId}`),
  );
  const starts = chapters.map((_, index) =>
    chapters.slice(0, index).reduce((sum, item) => sum + item.articles.length, 1),
  );

  const change = (key: number, update: (chapter: Chapter) => Chapter) =>
    setChapters((all) =>
      all.map((chapter) => (chapter.key === key ? update(chapter) : chapter)),
    );
  const remove = ({ key }: Chapter) => {
    setChapters((all) => all.filter((chapter) => chapter.key !== key));
    setRemoving(null);
  };

  return (
    <form
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        // Bab yang belum disentuh tidak ikut disimpan.
        form.set("chapters", JSON.stringify(chapters.filter(hasText)));
        if (file) form.set("file", file);
        if (keepsFile) form.set("keepFile", "1");
        run(regulation?.id ?? null, form);
      }}
    >
      <div className="grid min-w-0 gap-5">
        {chapters.map((chapter, index) => (
          <fieldset key={chapter.key} className={`${panel} grid min-w-0 animate-rise gap-4`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-[24px] leading-8 font-bold text-primary">
                Bab {roman(index + 1)}
              </h2>
              <button
                type="button"
                aria-label={`Hapus bab ${roman(index + 1)}`}
                onClick={() =>
                  hasText(chapter) ? setRemoving(chapter) : remove(chapter)
                }
                className={buttons.danger}
              >
                Hapus bab
              </button>
            </div>
            <TextField
              label="Judul bab"
              name={`bab-${chapter.key}`}
              placeholder="Contoh: Waktu kerja"
              value={chapter.title}
              maxLength={150}
              autoComplete="off"
              required={hasText(chapter)}
              onChange={(event) =>
                change(chapter.key, (old) => ({ ...old, title: event.target.value }))
              }
            />
            {chapter.articles.map((article, position) => {
              const edit = (values: Partial<Article>) =>
                change(chapter.key, (old) => ({
                  ...old,
                  articles: old.articles.map((item) =>
                    item.key === article.key ? { ...item, ...values } : item,
                  ),
                }));
              return (
                <div
                  key={article.key}
                  className="grid gap-3 border-l-4 border-highlight pl-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold">
                      Pasal {starts[index] + position}
                    </h3>
                    {chapter.articles.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Hapus pasal ${starts[index] + position}`}
                        onClick={() =>
                          change(chapter.key, (old) => ({
                            ...old,
                            articles: old.articles.filter(
                              ({ key }) => key !== article.key,
                            ),
                          }))
                        }
                        className="grid size-10 rotate-45 place-items-center rounded-full text-danger transition hover:bg-danger-soft"
                      >
                        <Icon name="plus" size={20} />
                      </button>
                    )}
                  </div>
                  <TextField
                    label="Judul pasal"
                    name={`pasal-${article.key}`}
                    placeholder="Contoh: Hari dan jam kerja"
                    value={article.title}
                    maxLength={150}
                    autoComplete="off"
                    required={hasText(chapter)}
                    onChange={(event) => edit({ title: event.target.value })}
                  />
                  <TextAreaField
                    label="Isi pasal"
                    name={`isi-${article.key}`}
                    placeholder={"(1) Tulis ayat pertama di sini.\n(2) Ayat berikutnya di baris baru."}
                    rows={3}
                    value={article.body}
                    maxLength={5000}
                    required={hasText(chapter)}
                    onChange={(event) => edit({ body: event.target.value })}
                  />
                </div>
              );
            })}
            <button
              type="button"
              onClick={() =>
                change(chapter.key, (old) => ({
                  ...old,
                  articles: [...old.articles, newArticle()],
                }))
              }
              className={`${buttons.soft} justify-self-start`}
            >
              <Icon name="plus" size={20} />
              Tambah pasal
            </button>
          </fieldset>
        ))}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setChapters((all) => [...all, newChapter()])}
            className={buttons.highlight}
          >
            <Icon name="plus" size={20} />
            Tambah bab
          </button>
          {!chapters.some(hasText) && (
            <button
              type="button"
              onClick={() =>
                setChapters(
                  OUTLINE.map(([title, articles]) =>
                    newChapter(
                      title,
                      articles.map((name) => newArticle(name)),
                    ),
                  ),
                )
              }
              className={buttons.soft}
            >
              Pakai kerangka umum
            </button>
          )}
        </div>
      </div>

      <div className={`${panel} grid gap-4 xl:sticky xl:top-5`}>
        <h2 className={heading}>Tentang peraturan ini</h2>
        <TextField
          label="Nama peraturan"
          name="title"
          defaultValue={regulation?.title}
          placeholder="Contoh: Peraturan perusahaan"
          maxLength={150}
          autoComplete="off"
          required
        />
        <TextField
          label="Nomor dokumen (opsional)"
          name="number"
          defaultValue={regulation?.number ?? ""}
          placeholder="Contoh: 01/HR/2026"
          maxLength={50}
          autoComplete="off"
        />
        <DateField
          label="Mulai berlaku (opsional)"
          name="effectiveOn"
          defaultValue={regulation?.effectiveOn ?? ""}
        />
        <PdfPicker
          file={file}
          savedSize={keepsFile ? (regulation?.size ?? null) : null}
          onChange={(next) => {
            setFile(next);
            setKeepsFile(false);
          }}
        />
        <SaveBar
          label="Simpan peraturan"
          savedNote=""
          isPending={isPending}
          error={error}
        />
      </div>
      {removing && (
        <ConfirmDialog
          title="Hapus bab ini?"
          text="Judul dan semua pasal di dalamnya ikut hilang dari formulir."
          confirmLabel="Hapus bab"
          isPending={false}
          error=""
          onConfirm={() => remove(removing)}
          onClose={() => setRemoving(null)}
        />
      )}
    </form>
  );
}

function PdfPicker({
  file,
  savedSize,
  onChange,
}: {
  file: File | null;
  /** Ukuran PDF yang sudah tersimpan. */
  savedSize: number | null;
  onChange: (file: File | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const size = file?.size ?? savedSize;
  return (
    <div className="grid gap-2">
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        aria-label="File PDF"
        className="hidden"
        onChange={(event) => {
          const next = event.target.files?.[0];
          event.target.value = "";
          if (!next) return;
          const problem = pdfProblem(next);
          setError(problem);
          if (!problem) onChange(next);
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="flex min-h-18 items-center gap-3 rounded-[20px] border-2 border-dashed border-line bg-field px-4 py-3 text-left transition hover:border-primary hover:bg-tint"
      >
        <span className="text-primary">
          <Icon name="document" size={26} />
        </span>
        <span className="min-w-0">
          <b className="block text-[15px] wrap-break-word">
            {file?.name ?? (size ? "PDF tersimpan" : "Unggah PDF (opsional)")}
          </b>
          <span className="text-[13px] text-muted">
            {size ? fileSize(size) : "Paling besar 8 MB"}
          </span>
        </span>
      </button>
      {size !== null && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="justify-self-start px-1 text-sm font-semibold text-danger hover:underline"
        >
          Lepas PDF
        </button>
      )}
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}
