"use client";

import Link from "next/link";
import { useState } from "react";
import { setManagerAction } from "@/app/(admin)/struktur/actions";
import { SelectField } from "@/components/ui/field";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import { pathToRoot, type OrgNode, type OrgPerson } from "@/utils/org-tree";
import { Avatar } from "./avatar";

/** Data satu orang, tempat HR mengatur atasan dan timnya. */
export function PersonPanel({
  person,
  node,
  nodes,
  people,
  loose,
  onClose,
}: {
  person: OrgPerson;
  node: OrgNode;
  nodes: ReadonlyMap<string, OrgNode>;
  people: OrgPerson[];
  /** Karyawan yang belum punya atasan maupun tim. */
  loose: OrgPerson[];
  onClose: () => void;
}) {
  const current = node.parent?.person?.id ?? null;
  const [manager, setManager] = useState(String(current ?? ""));
  const [picked, setPicked] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const save = useServerAction(setManagerAction, () =>
    setNote("Atasan tersimpan"),
  );
  const add = useServerAction(setManagerAction, () => {
    setNote("Tim tersimpan");
    setPicked([]);
  });
  // Anggota timnya sendiri tidak bisa menjadi atasannya.
  const managers = people.filter(
    ({ id }) => !pathToRoot(nodes.get(`p${id}`)).has(node.key),
  );
  const candidates = loose.filter(({ id }) => id !== person.id);
  const error = save.error || add.error;

  return (
    <aside
      data-fixed
      role="dialog"
      aria-label={person.name}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="absolute inset-x-3 bottom-3 z-10 grid max-h-[72%] animate-rise cursor-default gap-4 overflow-y-auto rounded-[26px] bg-white p-5 shadow-2xl sm:inset-x-auto sm:top-3 sm:right-3 sm:bottom-auto sm:max-h-[calc(100%-24px)] sm:w-86"
    >
      <div className="flex items-start gap-3">
        <Avatar id={person.id} name={person.name} />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-6 font-bold wrap-break-word">
            {person.name}
          </h2>
          <p className="text-sm text-muted">
            {person.position}, {person.division}
          </p>
        </div>
        <button
          type="button"
          // Pengguna keyboard langsung berada di panel ini.
          autoFocus
          onClick={onClose}
          className="h-11 rounded-xl px-3 text-sm font-semibold text-brand hover:bg-field"
        >
          Tutup
        </button>
      </div>
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setNote("");
          save.run([person.id], manager ? Number(manager) : null);
        }}
      >
        <SelectField
          label="Atasan"
          name="manager"
          value={manager}
          onChange={(event) => setManager(event.target.value)}
        >
          <option value="">Tidak punya atasan</option>
          {managers.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <button
          type="submit"
          disabled={save.isPending || manager === String(current ?? "")}
          className={buttons.primary}
        >
          {save.isPending ? "Menyimpan..." : "Simpan atasan"}
        </button>
      </form>
      {candidates.length > 0 && (
        <form
          className="grid gap-3 border-t border-segment pt-4"
          onSubmit={(event) => {
            event.preventDefault();
            setNote("");
            add.run(picked, person.id);
          }}
        >
          <fieldset className="min-w-0">
            <legend className="font-bold">Tambah anggota tim</legend>
            <div className="mt-2 grid max-h-52 gap-1 overflow-y-auto">
              {candidates.map(({ id, name }) => (
                <label
                  key={id}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-canvas px-3 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={picked.includes(id)}
                    onChange={(event) =>
                      setPicked(
                        event.target.checked
                          ? [...picked, id]
                          : picked.filter((other) => other !== id),
                      )
                    }
                    className="size-5 shrink-0 accent-brand"
                  />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
          <button
            type="submit"
            disabled={add.isPending || picked.length === 0}
            className={buttons.soft}
          >
            {add.isPending
              ? "Menyimpan..."
              : picked.length > 0
                ? `Masukkan ${picked.length} orang`
                : "Pilih orang dulu"}
          </button>
        </form>
      )}
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : (
        <p
          role="status"
          className="text-sm font-semibold text-success empty:hidden"
        >
          {note}
        </p>
      )}
      <Link
        href={`/karyawan/${person.id}`}
        className="text-[15px] font-semibold text-brand underline"
      >
        Buka data karyawan
      </Link>
    </aside>
  );
}
