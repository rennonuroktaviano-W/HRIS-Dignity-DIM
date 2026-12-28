"use client";

import { useState } from "react";
import type { OrgPerson } from "@/types/structure";

/** Daftar centang untuk memasukkan banyak orang sekaligus. */
export function MemberPicker({
  people,
  describe,
}: {
  people: OrgPerson[];
  /** Keterangan tempat orang itu sekarang. */
  describe: (person: OrgPerson) => string;
}) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  if (people.length === 0) return null;
  return (
    <fieldset className="min-w-0">
      <legend className="font-bold">Masukkan anggota</legend>
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        // Enter di pencarian tidak boleh menyimpan formulir.
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
        aria-label="Cari anggota"
        placeholder="Cari nama"
        className="mt-2 h-12 w-full rounded-2xl bg-field px-4 placeholder:text-muted"
      />
      <div className="mt-2 grid max-h-52 thin-scroll gap-1 overflow-y-auto">
        {people.map((person) => (
          <label
            key={person.id}
            // Yang tidak cocok disembunyikan saja, supaya centangnya tetap.
            hidden={!person.name.toLowerCase().includes(query)}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-row px-3 py-1.5 text-sm transition hover:bg-segment has-checked:bg-segment [&[hidden]]:hidden"
          >
            <input
              type="checkbox"
              name="members"
              value={person.id}
              className="size-5"
            />
            <span className="min-w-0">
              <b className="block">{person.name}</b>
              <span className="text-xs text-muted">
                {person.position}
                {describe(person)}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
