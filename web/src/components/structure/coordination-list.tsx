"use client";

import { deleteCoordinationAction } from "@/app/(admin)/struktur/actions";
import { Icon } from "@/components/ui/icon";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { OrgData, OrgEnd } from "@/types/structure";
import { endName, isSameEnd } from "@/utils/coordination";
import { LineSample } from "./coordination-legend";

/** Garis koordinasi milik satu orang atau satu divisi. */
export function CoordinationList({
  end,
  data,
  onAdd,
}: {
  end: OrgEnd;
  data: OrgData;
  onAdd: (from: OrgEnd) => void;
}) {
  const groups = [
    {
      title: "Juga melapor ke",
      rows: data.coordinations
        .filter(({ from }) => isSameEnd(from, end))
        // Milik orang ke orang sudah ada di isian "Koordinasi kepada".
        .filter(({ to }) => end.type === "division" || to.type === "division")
        .map(({ id, to, note }) => ({ id, other: to, note })),
    },
    {
      title: "Menerima laporan dari",
      rows: data.coordinations
        .filter(({ to }) => isSameEnd(to, end))
        .map(({ id, from, note }) => ({ id, other: from, note })),
    },
  ].filter(({ rows }) => rows.length > 0);
  return (
    <section className="grid gap-3 border-t border-line pt-4">
      <h3 className="flex items-center gap-2.5 font-bold">
        <LineSample isDashed />
        Garis koordinasi
      </h3>
      {groups.map(({ title, rows }) => (
        <div key={title} className="grid gap-2">
          <p className="text-sm text-muted">{title}</p>
          <ul className="grid gap-2">
            {rows.map(({ id, other, note }) => (
              <Row key={id} id={id} other={other} note={note} data={data} />
            ))}
          </ul>
        </div>
      ))}
      <button type="button" onClick={() => onAdd(end)} className={buttons.soft}>
        <Icon name="plus" size={20} />
        Tambah garis koordinasi
      </button>
    </section>
  );
}

function Row({
  id,
  other,
  note,
  data,
}: {
  id: number;
  other: OrgEnd;
  note: string | null;
  data: OrgData;
}) {
  const remove = useServerAction(deleteCoordinationAction);
  const name = endName(data, other);
  const person =
    other.type === "person"
      ? data.people.find((item) => item.id === other.id)
      : undefined;
  return (
    <li className="rounded-[20px] bg-canvas p-2.5">
      <div className="flex items-center gap-3">
        {person ? (
          <PersonAvatar name={person.name} picture={person.picture} />
        ) : (
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-deep text-highlight">
            <Icon name="tree" size={22} />
          </span>
        )}
        <p className="min-w-0 flex-1 text-[13px] leading-[18px]">
          <b className="block text-[15px] wrap-break-word">{name}</b>
          {person && <span className="block text-muted">{person.position}</span>}
          {note && (
            <span className="block font-semibold wrap-break-word text-coordination">
              {note}
            </span>
          )}
        </p>
        <button
          type="button"
          aria-label={`Hapus garis koordinasi dengan ${name}`}
          disabled={remove.isPending}
          onClick={() => remove.run(id)}
          className="grid size-11 shrink-0 place-items-center rounded-2xl bg-danger-soft text-danger hover:brightness-95 disabled:opacity-60"
        >
          <Icon name="trash" size={20} />
        </button>
      </div>
      {remove.error && (
        <p role="alert" className="pt-2 text-sm text-danger">
          {remove.error}
        </p>
      )}
    </li>
  );
}
