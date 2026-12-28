"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { heading } from "@/components/ui/styles";
import type { RecapRow } from "@/lib/server/admin/recap";
import { duration } from "@/utils/punctuality";
import { arrivalText } from "./labels";

/** Tanpa catatan harian, supaya data yang dikirim ke browser tetap kecil. */
export type TableRow = Omit<RecapRow, "days">;

const COLUMNS = [
  ["present", "Hadir"],
  ["onTime", "Tepat waktu"],
  ["late", "Terlambat"],
  ["arrival", "Rata-rata datang"],
  ["leftEarly", "Pulang cepat"],
  ["annual", "Cuti"],
  ["permit", "Izin"],
  ["sick", "Sakit"],
  ["absent", "Tidak absen"],
  ["rejected", "Luar ditolak"],
] as const;

type Key = (typeof COLUMNS)[number][0] | "name";

/** Semua karyawan. Bisa dicari, dan diurutkan dengan mengklik judul kolom. */
export function RecapTable({
  rows,
  query,
}: {
  rows: TableRow[];
  query: string;
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<{ key: Key; isDown: boolean }>({
    key: "name",
    isDown: false,
  });
  const wanted = search.trim().toLowerCase();
  const shown = rows
    .filter((row) =>
      [row.name, row.number, row.division].some((value) =>
        value.toLowerCase().includes(wanted),
      ),
    )
    .sort((a, b) => {
      const order =
        sort.key === "name"
          ? a.name.localeCompare(b.name)
          : (a[sort.key] ?? Infinity) - (b[sort.key] ?? Infinity);
      return (sort.isDown ? -order : order) || a.name.localeCompare(b.name);
    });

  const head = (key: Key, label: string, className: string) => {
    const isSorted = sort.key === key;
    return (
      <th
        key={key}
        scope="col"
        aria-sort={
          isSorted ? (sort.isDown ? "descending" : "ascending") : undefined
        }
        className={`py-1.5 font-normal ${className}`}
      >
        <button
          type="button"
          onClick={() =>
            setSort({ key, isDown: isSorted ? !sort.isDown : key !== "name" })
          }
          className={`inline-flex min-h-9 items-center gap-1 rounded-lg px-1.5 hover:bg-tint hover:text-content ${
            isSorted ? "font-bold text-content" : ""
          }`}
        >
          {label}
          {isSorted && (
            <span className={sort.isDown ? "" : "rotate-180"}>
              <Icon name="chevron" size={14} />
            </span>
          )}
        </button>
      </th>
    );
  };

  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={heading}>Semua karyawan</h2>
        <label className="flex h-12 w-full items-center gap-2.5 rounded-2xl bg-field px-4 text-muted focus-within:ring-2 focus-within:ring-primary sm:w-72">
          <Icon name="search" size={20} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama, NIK, atau divisi"
            aria-label="Cari karyawan di rekap"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-content outline-none placeholder:text-muted"
          />
        </label>
      </div>
      <div
        className="thin-scroll overflow-x-auto rounded-[24px] border border-line"
        tabIndex={0}
        role="region"
        aria-label="Rekap absen per karyawan"
      >
        <table className="w-full min-w-[1080px] text-[15px]">
          <thead>
            <tr className="text-[13px] text-muted">
              {head("name", "Nama", "pl-3.5 text-left")}
              {COLUMNS.map(([key, label]) =>
                head(key, label, "px-1.5 text-right last:pr-3.5"),
              )}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr
                key={row.id}
                className="border-t border-line transition hover:bg-canvas"
              >
                <th scope="row" className="px-5 py-2.5 text-left font-normal">
                  <Link
                    href={`/absen/rekap/${row.id}?${query}`}
                    className="flex items-center gap-3"
                  >
                    <PersonAvatar name={row.name} picture={row.picture} />
                    <span className="min-w-0">
                      <b className="block font-bold wrap-break-word">
                        {row.name}
                      </b>
                      <span className="block text-[13px] text-muted">
                        {row.division}
                        {!row.isActive && ", nonaktif"}
                      </span>
                    </span>
                  </Link>
                </th>
                {COLUMNS.map(([key]) => (
                  <td
                    key={key}
                    className={`px-3 py-2.5 text-right tabular-nums last:pr-5 ${row[key] ? "font-semibold" : "text-muted"}`}
                  >
                    {key === "arrival" ? arrivalText(row.arrival) : row[key]}
                    {key === "late" && row.late > 0 && (
                      <span className="block text-[13px] font-normal whitespace-nowrap text-muted">
                        {duration(row.lateMinutes)}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <p className="px-4 py-10 text-center text-muted">
            Tidak ada karyawan yang cocok.
          </p>
        )}
      </div>
    </section>
  );
}
