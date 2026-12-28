"use client";

import { useState } from "react";
import {
  addHolidaysAction,
  removeHolidayAction,
} from "@/app/(admin)/kantor/actions";
import { DateField } from "@/components/ui/date-field";
import { TextField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import { longDate } from "@/utils/format";

type Holiday = { date: string; name: string };

export function Holidays({
  holidays,
  years,
}: {
  holidays: Holiday[];
  years: [number, number];
}) {
  // Isian dikosongkan setelah tersimpan.
  const [saves, setSaves] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [start, setStart] = useState("");
  const { run, isPending, error } = useServerAction(addHolidaysAction, () => {
    setSaves((count) => count + 1);
    setIsSaved(true);
    setStart("");
  });
  const min = `${years[0]}-01-01`;
  const max = `${years[1]}-12-31`;

  return (
    <section className={`${panel} grid gap-5`}>
      <div>
        <h2 className="font-display text-[21px] leading-7 font-bold">Hari libur</h2>
        <p className="mt-0.5 text-[15px] text-muted">
          Tidak dihitung sebagai hari kerja di rekap absen dan pengajuan cuti
          baru. Sabtu dan Minggu sudah libur otomatis.
        </p>
      </div>
      <form
        key={saves}
        method="post"
        onChange={() => setIsSaved(false)}
        onSubmit={(event) => {
          event.preventDefault();
          run(new FormData(event.currentTarget));
        }}
        className="grid gap-3"
      >
        <TextField
          label="Nama hari libur"
          name="name"
          placeholder="Contoh: Hari Natal"
          maxLength={100}
          required
        />
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <DateField
            label="Tanggal"
            name="start"
            min={min}
            max={max}
            value={start}
            onChange={(event) => setStart(event.target.value)}
            required
          />
          <DateField
            label="Sampai tanggal"
            name="end"
            min={start || min}
            max={max}
            hint="Kosongkan kalau hanya satu hari."
          />
        </div>
        <SaveBar
          label="Tambah hari libur"
          savedNote={isSaved ? "Hari libur tersimpan" : ""}
          isPending={isPending}
          error={error}
        />
      </form>
      {years.map((year) => (
        <HolidayYear
          key={year}
          year={year}
          holidays={holidays.filter(({ date }) => date.startsWith(`${year}`))}
        />
      ))}
    </section>
  );
}

function HolidayYear({
  year,
  holidays,
}: {
  year: number;
  holidays: Holiday[];
}) {
  const { run, isPending, error } = useServerAction(removeHolidayAction);
  return (
    <div>
      <h3 className="mb-2 font-bold">
        {year}{" "}
        <span className="font-normal text-muted">({holidays.length} hari)</span>
      </h3>
      <ul className="grid gap-2">
        {holidays.map(({ date, name }) => (
          <li
            key={date}
            className="flex items-center justify-between gap-4 rounded-2xl bg-field py-2 pr-2 pl-4"
          >
            <p className="min-w-0">
              <b className="block text-[15px] wrap-break-word">{name}</b>
              <span className="text-[13px] text-muted">
                {longDate(date, true)}
              </span>
            </p>
            <button
              type="button"
              disabled={isPending}
              onClick={() => run(date)}
              aria-label={`Hapus ${name}, ${longDate(date)}`}
              className="h-11 shrink-0 rounded-xl px-3 text-sm font-semibold text-danger transition hover:bg-danger-soft disabled:opacity-60"
            >
              Hapus
            </button>
          </li>
        ))}
      </ul>
      {holidays.length === 0 && (
        <p className="text-[15px] text-muted">Belum ada hari libur.</p>
      )}
      <p role="alert" className="mt-2 text-sm text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}
