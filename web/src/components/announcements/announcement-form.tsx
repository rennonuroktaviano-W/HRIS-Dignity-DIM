"use client";

import Link from "next/link";
import { useState } from "react";
import { saveAnnouncementAction } from "@/app/(admin)/pengumuman/actions";
import { BrandArc } from "@/components/ui/brand-arc";
import { TextAreaField, TextField } from "@/components/ui/field";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { Announcement } from "@/types/admin";

type When = "now" | "schedule" | "draft";

const INITIAL_WHEN = {
  published: "now",
  scheduled: "schedule",
  draft: "draft",
} as const;

export function AnnouncementForm({
  announcement,
}: {
  announcement?: Announcement;
}) {
  const isPublished = announcement?.status === "published";
  const [when, setWhen] = useState<When>(
    announcement ? INITIAL_WHEN[announcement.status] : "now",
  );
  const [title, setTitle] = useState(announcement?.title ?? "");
  const [body, setBody] = useState(announcement?.body ?? "");
  const { run, isPending, error } = useServerAction(
    saveAnnouncementAction.bind(null, announcement?.id ?? null),
  );
  const options: { value: When; label: string }[] = [
    { value: "now", label: isPublished ? "Tetap terbit" : "Terbitkan sekarang" },
    { value: "schedule", label: "Jadwalkan" },
    { value: "draft", label: isPublished ? "Tarik jadi draf" : "Simpan draf" },
  ];

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <form
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          run(new FormData(event.currentTarget));
        }}
        className={`${panel} grid gap-4`}
      >
        <TextField
          label="Judul"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={150}
          required
        />
        <TextField
          label="Ringkasan"
          name="summary"
          defaultValue={announcement?.summary}
          maxLength={300}
          hint="Satu kalimat yang tampil di beranda aplikasi."
          required
        />
        <TextAreaField
          label="Isi pengumuman"
          name="body"
          rows={8}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={5000}
          required
        />
        <TextField
          label="Pengirim"
          name="sender"
          defaultValue={announcement?.sender ?? "HR"}
          maxLength={100}
          required
        />
        <fieldset>
          <legend className="mb-2 px-1 text-[15px] font-semibold">
            Waktu terbit
          </legend>
          <div className="flex flex-wrap gap-2">
            {options.map(({ value, label }) => (
              <label
                key={value}
                className="flex h-12 cursor-pointer items-center gap-2.5 rounded-2xl bg-field px-4 text-[15px] font-semibold has-checked:bg-brand-navy has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-brand-orange"
              >
                <input
                  type="radio"
                  name="when"
                  value={value}
                  checked={when === value}
                  onChange={() => setWhen(value)}
                  className="accent-brand-orange"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {when === "schedule" && (
          <TextField
            label="Tanggal dan jam terbit"
            name="publishAt"
            type="datetime-local"
            defaultValue={
              announcement?.status === "scheduled"
                ? announcement.publishedAt?.slice(0, 16)
                : undefined
            }
            required
          />
        )}
        <p role="alert" className="text-sm text-danger empty:hidden">
          {error}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isPending}
            className={buttons.primary}
          >
            {isPending
              ? "Menyimpan..."
              : when === "now" && !isPublished
                ? "Terbitkan"
                : "Simpan"}
          </button>
          <Link href="/pengumuman" className={buttons.soft}>
            Batal
          </Link>
        </div>
      </form>
      <Preview title={title} body={body} />
    </div>
  );
}

/** Gambaran halaman pengumuman di aplikasi karyawan. */
function Preview({ title, body }: { title: string; body: string }) {
  return (
    <section aria-label="Pratinjau di aplikasi" className="grid gap-3">
      <p className="text-[15px] text-muted">Pratinjau di aplikasi</p>
      <div className="overflow-hidden rounded-[32px] bg-brand">
        <div className="relative overflow-hidden px-6 pt-24 pb-7 text-white">
          <BrandArc
            className="-top-10 -right-20 w-64"
            light="#1b84ea"
            dark="#083b93"
          />
          <p className="relative text-[28px] leading-8 font-bold tracking-tight wrap-break-word">
            {title || "Judul pengumuman"}
          </p>
        </div>
        <div className="min-h-44 rounded-t-[28px] bg-white p-6 text-[15px] leading-6 wrap-break-word whitespace-pre-line">
          {body || "Isi pengumuman tampil di sini."}
        </div>
      </div>
    </section>
  );
}
