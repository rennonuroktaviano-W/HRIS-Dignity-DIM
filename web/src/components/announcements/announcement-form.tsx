"use client";

import { useState } from "react";
import { saveAnnouncementAction } from "@/app/(admin)/pengumuman/actions";
import { BrandPattern } from "@/components/ui/brand-pattern";
import { DateField } from "@/components/ui/date-field";
import { CheckField, TextAreaField, TextField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { buttons, panel } from "@/components/ui/styles";
import { TimeField } from "@/components/ui/time-field";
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
  const [allowLikes, setAllowLikes] = useState(
    announcement?.allowLikes ?? true,
  );
  const [allowComments, setAllowComments] = useState(
    announcement?.allowComments ?? true,
  );
  const planned =
    announcement?.status === "scheduled" ? announcement.publishedAt : null;
  const [publishDate, setPublishDate] = useState(planned?.slice(0, 10) ?? "");
  const [publishTime, setPublishTime] = useState(
    planned?.slice(11, 16) ?? "08:00",
  );
  const { run, isPending, error } = useServerAction(
    saveAnnouncementAction.bind(null, announcement?.id ?? null),
  );
  const options: { value: When; label: string }[] = [
    { value: "now", label: isPublished ? "Tetap terbit" : "Terbitkan sekarang" },
    { value: "schedule", label: "Jadwalkan" },
    { value: "draft", label: isPublished ? "Tarik jadi draf" : "Simpan draf" },
  ];

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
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
            Tanggapan karyawan
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <CheckField
              label="Like"
              name="allowLikes"
              hint="Karyawan bisa menyukai"
              checked={allowLikes}
              onChange={(event) => setAllowLikes(event.target.checked)}
            />
            <CheckField
              label="Komentar"
              name="allowComments"
              hint="Karyawan bisa berkomentar"
              checked={allowComments}
              onChange={(event) => setAllowComments(event.target.checked)}
            />
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 px-1 text-[15px] font-semibold">
            Waktu terbit
          </legend>
          <div className="flex flex-wrap gap-2">
            {options.map(({ value, label }) => (
              <label
                key={value}
                className="flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-field px-4 text-[15px] font-semibold has-checked:bg-highlight has-focus-visible:outline-3 has-focus-visible:outline-primary"
              >
                <input
                  type="radio"
                  name="when"
                  value={value}
                  checked={when === value}
                  onChange={() => setWhen(value)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {when === "schedule" && (
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <DateField
              label="Tanggal terbit"
              name="publishDate"
              value={publishDate}
              onChange={(event) => setPublishDate(event.target.value)}
              required
            />
            <TimeField
              label="Jam terbit"
              name="publishTime"
              value={publishTime}
              onChange={(event) => setPublishTime(event.target.value)}
              required
            />
            <input
              type="hidden"
              name="publishAt"
              value={`${publishDate}T${publishTime}`}
            />
          </div>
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
      <Preview
        title={title}
        body={body}
        allowLikes={allowLikes}
        allowComments={allowComments}
      />
    </div>
  );
}

/** Gambaran halaman pengumuman di aplikasi karyawan. */
function Preview({
  title,
  body,
  allowLikes,
  allowComments,
}: {
  title: string;
  body: string;
  allowLikes: boolean;
  allowComments: boolean;
}) {
  return (
    <section aria-label="Pratinjau di aplikasi" className="xl:sticky xl:top-7">
      <PhoneFrame label="Begini tampilannya di aplikasi">
        <div className="flex h-full flex-col bg-deep">
          <div className="relative h-32 shrink-0">
            <BrandPattern seed={31} columns={6} rows={3} />
          </div>
          <div className="relative -mt-5 min-h-0 flex-1 thin-scroll overflow-y-auto rounded-t-[28px] bg-canvas p-5">
            <p className="font-display text-2xl leading-7 font-bold tracking-tight wrap-break-word">
              {title || "Judul pengumuman"}
            </p>
            <p className="mt-3 min-h-28 text-sm leading-6 wrap-break-word whitespace-pre-line">
              {body || "Isi pengumuman tampil di sini."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold">
              {allowLikes && (
                <span className="flex h-11 items-center gap-2 rounded-full bg-surface px-4">
                  <Icon name="heart" size={20} />
                  Suka
                </span>
              )}
              {allowComments && (
                <span className="flex h-11 items-center gap-2 rounded-full bg-surface px-4">
                  <Icon name="comment" size={20} />
                  Komentar
                </span>
              )}
            </div>
          </div>
        </div>
      </PhoneFrame>
    </section>
  );
}
