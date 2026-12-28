"use client";

import { useState, type ReactNode } from "react";
import { saveThemeAction } from "@/app/(admin)/kantor/actions";
import { BrandPattern } from "@/components/ui/brand-pattern";
import { Icon, type IconName } from "@/components/ui/icon";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { SaveBar } from "@/components/ui/save-bar";
import { panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { ThemeName } from "@/utils/themes";
import { ThemeField } from "./theme-field";

/** Pilihan warna dengan contoh beranda aplikasi di sebelahnya. */
export function ThemeSection({
  theme: saved,
  company,
  children,
}: {
  theme: ThemeName;
  company: string;
  /** Bagian profil lain di bawah pilihan warna. */
  children: ReactNode;
}) {
  const [theme, setTheme] = useState(saved);
  const [isSaved, setIsSaved] = useState(false);
  const { run, isPending, error } = useServerAction(saveThemeAction, () =>
    setIsSaved(true),
  );
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="grid gap-5">
        <form
          method="post"
          onSubmit={(event) => {
            event.preventDefault();
            run(new FormData(event.currentTarget));
          }}
          className={`${panel} grid gap-4`}
        >
          <ThemeField
            label="Warna aplikasi"
            hint="Berlaku untuk aplikasi karyawan dan panel HR ini."
            value={theme}
            onChange={(next) => {
              setTheme(next);
              setIsSaved(false);
            }}
          />
          <SaveBar
            label="Pakai warna ini"
            savedNote={
              isSaved ? "Warna tersimpan. Aplikasi ikut berubah saat dibuka lagi." : ""
            }
            isPending={isPending}
            error={error}
          />
        </form>
        {children}
      </div>
      <div className="xl:sticky xl:top-7">
        <PhoneFrame theme={theme} label="Contoh beranda karyawan">
          <Home company={company} />
        </PhoneFrame>
      </div>
    </div>
  );
}

const SHORTCUTS: [IconName, string][] = [
  ["ticket", "Tiket"],
  ["medical", "Medical"],
  ["wallet", "Slip gaji"],
  ["grid", "Semua"],
];

const MENU: [IconName, string][] = [
  ["clock", "Absen"],
  ["megaphone", "Info"],
  ["calendar", "Cuti"],
  ["user", "Profil"],
];

function Home({ company }: { company: string }) {
  return (
    <div aria-hidden="true" className="flex h-full flex-col text-xs">
      <div className="flex flex-1 flex-col gap-4 p-4 pt-6">
        <div className="flex items-center justify-between">
          <p className="font-display text-xl font-bold">Pagi, Budi</p>
          <PersonAvatar name="Budi" className="size-9 rounded-xl" />
        </div>
        <div className="relative overflow-hidden rounded-[26px] bg-deep p-4 text-white">
          <div className="absolute top-3 right-3 size-16">
            <BrandPattern seed={8} columns={2} rows={2} gaps={0} />
          </div>
          <p className="relative w-32 truncate text-on-deep">{company}</p>
          <p className="relative mt-3 font-display text-[40px] leading-11 font-bold">
            07.52
          </p>
          <p className="text-on-deep">Jam kerja 08.00 sampai 17.00</p>
          <div className="mt-4 flex h-12 items-center gap-2.5 rounded-full bg-deep-light p-1.5 font-bold">
            <span className="grid size-9 place-items-center rounded-full bg-highlight text-content">
              <Icon name="arrow" size={18} />
            </span>
            Geser untuk absen masuk
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-semibold">
          {SHORTCUTS.map(([icon, label], index) => (
            <span key={label} className="grid justify-items-center gap-1.5">
              <span
                className={`grid size-12 place-items-center rounded-[18px] text-primary ${index === 3 ? "bg-highlight-soft" : "bg-surface"}`}
              >
                <Icon name={icon} size={20} />
              </span>
              {label}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3 rounded-[20px] bg-surface p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-highlight text-content">
            <Icon name="megaphone" size={18} />
          </span>
          <b>Libur Tahun Baru</b>
        </div>
      </div>
      <div className="grid grid-cols-4 rounded-t-[26px] bg-surface px-2 py-3 text-center text-[11px]">
        {MENU.map(([icon, label], index) => (
          <span key={label} className="grid justify-items-center gap-1 font-semibold">
            <span
              className={`grid size-9 place-items-center rounded-full ${index === 0 ? "bg-deep text-highlight" : "text-muted"}`}
            >
              <Icon name={icon} size={20} />
            </span>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
