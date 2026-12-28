"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { OrgPerson } from "@/utils/org-tree";

const MAX_RESULTS = 6;

export function TreeSearch({
  people,
  onPick,
}: {
  people: OrgPerson[];
  onPick: (person: OrgPerson) => void;
}) {
  const [text, setText] = useState("");
  const query = text.trim().toLowerCase();
  const results = query
    ? people
        .filter(({ name, position }) =>
          `${name} ${position}`.toLowerCase().includes(query),
        )
        .slice(0, MAX_RESULTS)
    : [];

  function pick(person: OrgPerson) {
    setText("");
    onPick(person);
  }

  return (
    <form
      data-fixed
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        if (results[0]) pick(results[0]);
      }}
      className="absolute top-3 left-3 w-[min(280px,calc(100%-24px))] cursor-default"
    >
      <label className="flex h-12 items-center gap-2.5 rounded-2xl bg-white px-4">
        <Icon name="search" size={20} />
        <span className="sr-only">Cari orang di pohon</span>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Cari orang"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
        />
      </label>
      {query && (
        <ul className="mt-2 grid gap-1 rounded-2xl bg-white p-2 shadow-2xl">
          {results.map((person) => (
            <li key={person.id}>
              <button
                type="button"
                onClick={() => pick(person)}
                className="w-full rounded-xl px-3 py-2 text-left hover:bg-pale"
              >
                <b className="block text-sm">{person.name}</b>
                <span className="text-xs text-muted">{person.position}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="px-3 py-2 text-sm text-muted">Tidak ada yang cocok.</li>
          )}
        </ul>
      )}
    </form>
  );
}
