"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveSectionAction } from "@/app/(admin)/karyawan/actions";
import { CheckField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { heading, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import {
  sectionOf,
  type EmployeeRecord,
  type List,
  type Row,
  type SectionKey,
} from "@/utils/employee-record";
import { FieldInputs } from "./field-input";
import { FormFooter } from "./form-footer";

/** Formulir satu bagian data karyawan. */
export function SectionForm({
  employeeId,
  section,
  groups,
  lists,
  hasSameAddress,
  today,
}: {
  employeeId: number;
  section: SectionKey;
  groups: Partial<EmployeeRecord["groups"]>;
  lists: Partial<EmployeeRecord["lists"]>;
  hasSameAddress: boolean;
  today: string;
}) {
  const router = useRouter();
  const [isSame, setIsSame] = useState(hasSameAddress);
  const definition = sectionOf(section);
  const back = `/karyawan/${employeeId}?bagian=${definition.tab}`;
  const { run, isPending, error } = useServerAction(
    (form: FormData) => saveSectionAction(employeeId, section, form),
    () => router.replace(back),
  );
  return (
    <form
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        run(new FormData(event.currentTarget));
      }}
      className="grid grid-cols-[minmax(0,1fr)] gap-4"
    >
      {definition.groups.map(({ key, title, fields }) => (
        <section key={title} className={`${panel} grid gap-4`}>
          <h2 className={heading}>{title}</h2>
          {key === "domicile" && (
            <CheckField
              label="Sama dengan alamat KTP"
              name="sameAddress"
              checked={isSame}
              onChange={(event) => setIsSame(event.target.checked)}
            />
          )}
          {!(key === "domicile" && isSame) && (
            <FieldInputs
              prefix={key}
              fields={fields}
              // Alamat yang tadinya sama dimulai dari isian kosong.
              values={key === "domicile" && hasSameAddress ? {} : (groups[key] ?? {})}
              today={today}
            />
          )}
        </section>
      ))}
      {definition.lists.map((list) => (
        <Rows
          key={list.key}
          list={list}
          initial={lists[list.key] ?? []}
          today={today}
        />
      ))}
      <FormFooter backHref={back} isPending={isPending} error={error} />
    </form>
  );
}

function Rows({
  list,
  initial,
  today,
}: {
  list: List;
  initial: Row[];
  today: string;
}) {
  // `key` menjaga isian tetap di barisnya saat baris lain dihapus.
  const [rows, setRows] = useState(() =>
    initial.map((values, key) => ({ key, values })),
  );
  return (
    <section className={`${panel} grid gap-3`}>
      <h2 className={heading}>{list.title}</h2>
      {rows.length === 0 && (
        <p className="text-[15px] text-muted">{list.empty}</p>
      )}
      {rows.map(({ key, values }, index) => {
        const name = `${list.item} ${index + 1}`;
        return (
          <div
            key={key}
            role="group"
            aria-label={name}
            className="grid gap-3 rounded-3xl border border-line p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <b className="first-letter:uppercase">{name}</b>
              <button
                type="button"
                aria-label={`Hapus ${name}`}
                onClick={() =>
                  setRows((current) => current.filter((row) => row.key !== key))
                }
                className="grid size-11 place-items-center rounded-full bg-danger-soft text-danger transition hover:brightness-95"
              >
                <Icon name="trash" size={20} />
              </button>
            </div>
            <FieldInputs
              prefix={list.key}
              fields={list.fields}
              values={values}
              today={today}
            />
          </div>
        );
      })}
      {rows.length < list.max && (
        <button
          type="button"
          onClick={() =>
            setRows((current) => [
              ...current,
              {
                key: Math.max(-1, ...current.map((row) => row.key)) + 1,
                values: {},
              },
            ])
          }
          className="flex h-12 items-center justify-center gap-2 rounded-[20px] border-2 border-dashed border-line font-bold transition hover:bg-tint"
        >
          <Icon name="plus" size={18} />
          Tambah {list.item}
        </button>
      )}
    </section>
  );
}
