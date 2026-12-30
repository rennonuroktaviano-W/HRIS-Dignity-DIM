import type { ReactNode } from "react";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { buttons, heading, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import {
  CONTRACT_FIELDS,
  contractName,
  contractState,
  displayValue,
  isFilled,
  isSameAddress,
  sectionOf,
  type Contract,
  type EmployeeRecord,
  type Field,
  type Row,
  type SectionKey,
} from "@/utils/employee-record";
import { SecretValue } from "./secret-value";

/** Fakta tambahan yang dihitung, bukan diisi. */
export type Extra = [label: string, value: string];

/** Isi satu bagian data karyawan beserta tombol ubahnya. */
export function SectionView({
  employeeId,
  section,
  record,
  extras = [],
}: {
  employeeId: number;
  section: SectionKey;
  record: EmployeeRecord;
  extras?: Extra[];
}) {
  const { groups, lists } = sectionOf(section);
  const edit = (title: string) => (
    <EditLink href={`/karyawan/${employeeId}/ubah/${section}`} title={title} />
  );
  return (
    <>
      {groups.map(({ key, title, fields }, index) => {
        const values = record.groups[key];
        const missing = fields.filter(
          (field) => !field.isOptional && !isFilled(values[field.name]),
        ).length;
        const isSame = key === "domicile" && isSameAddress(record.groups);
        return (
          <Panel
            key={title}
            title={title}
            missing={fields.some((field) => !field.isOptional) ? missing : null}
            action={edit(title)}
          >
            {isSame ? (
              <p className="text-[15px] text-muted">Sama dengan alamat KTP.</p>
            ) : (
              <FactGrid
                fields={fields}
                values={values}
                extras={index === 0 ? extras : []}
              />
            )}
          </Panel>
        );
      })}
      {lists.map(({ key, title, fields, empty, isOptional }) => {
        const rows = record.lists[key];
        return (
          <Panel
            key={key}
            title={title}
            missing={isOptional ? null : rows.length > 0 ? 0 : 1}
            action={edit(title)}
          >
            {rows.length > 0 ? (
              <ul className="grid gap-3">
                {rows.map((row, index) => {
                  const [first, ...rest] = fields;
                  return (
                    <li key={index} className="rounded-[20px] bg-field p-4">
                      <b className="mb-2 block wrap-break-word">
                        {displayValue(first, row[first.name])}
                      </b>
                      <FactGrid fields={rest} values={row} />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-[15px] text-muted">{empty}</p>
            )}
          </Panel>
        );
      })}
    </>
  );
}

/** Riwayat kontrak, yang terbaru di atas. Addendum tampil di dalam kontraknya. */
export function ContractList({
  employeeId,
  contracts,
  today,
}: {
  employeeId: number;
  contracts: Contract[];
  today: string;
}) {
  const link = (id: string) => `/karyawan/${employeeId}/kontrak/${id}`;
  const main = contracts.filter((contract) => contract.addendumOf === null);
  return (
    <Panel
      title="Riwayat kontrak"
      missing={main.length > 0 ? null : 1}
      action={
        <Link href={link("baru")} className={buttons.primary}>
          <Icon name="plus" size={20} />
          Tambah kontrak
        </Link>
      }
    >
      {main.length > 0 ? (
        <ul className="grid gap-3">
          {main.map((contract) => {
            const state = contractState(contract.values, today);
            const name = contractName(contract);
            return (
              <li key={contract.id} className="grid gap-3 rounded-[20px] bg-field p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-[17px]">{name}</b>
                  <Tag tone={state.tone}>{state.label}</Tag>
                  <span className="ml-auto flex flex-wrap gap-2">
                    <Link
                      href={`/karyawan/${employeeId}/kontrak/baru?addendum=${contract.id}`}
                      aria-label={`Tambah addendum ${name}`}
                      className={buttons.white}
                    >
                      Addendum
                    </Link>
                    <EditLink href={link(String(contract.id))} title={name} />
                  </span>
                </div>
                <FactGrid fields={CONTRACT_FIELDS} values={contract.values} />
                {contracts
                  .filter((item) => item.addendumOf === contract.id)
                  .map((addendum) => (
                    <div
                      key={addendum.id}
                      className="grid gap-3 rounded-2xl border border-line bg-surface p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <b>Addendum</b>
                        <EditLink
                          href={link(String(addendum.id))}
                          title={`addendum ${name}`}
                        />
                      </div>
                      <FactGrid
                        // Addendum hanya memuat hal yang berubah.
                        fields={CONTRACT_FIELDS.filter((field) =>
                          isFilled(addendum.values[field.name]),
                        )}
                        values={addendum.values}
                      />
                    </div>
                  ))}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-[15px] text-muted">Belum ada kontrak yang dicatat.</p>
      )}
    </Panel>
  );
}

function EditLink({ href, title }: { href: string; title: string }) {
  return (
    <Link href={href} aria-label={`Ubah ${title}`} className={buttons.soft}>
      <Icon name="edit" size={18} />
      Ubah
    </Link>
  );
}

function Panel({
  title,
  missing,
  action,
  children,
}: {
  title: string;
  /** Jumlah yang belum diisi, atau null kalau tidak perlu dihitung. */
  missing: number | null;
  action: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={panel}>
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className={heading}>{title}</h2>
        {missing !== null && (
          <Tag tone={missing > 0 ? "warning" : "success"}>
            {missing > 0 ? `${missing} belum diisi` : "Lengkap"}
          </Tag>
        )}
        <span className="ml-auto">{action}</span>
      </div>
      {children}
    </section>
  );
}

function FactGrid({
  fields,
  values,
  extras = [],
}: {
  fields: readonly Field[];
  values: Row;
  extras?: Extra[];
}) {
  return (
    <dl className="grid gap-x-10 gap-y-3 text-[15px] md:grid-cols-2">
      {fields.map((field) => {
        const text = displayValue(field, values[field.name]);
        return (
          // Nominalnya sudah memakai Rp, jadi satuan di label dibuang.
          <Fact key={field.name} label={field.label.replace(" (Rp)", "")}>
            {text === null ? (
              <span className="font-normal text-muted">Belum diisi</span>
            ) : field.isSecret ? (
              <FreshOnReturn>
                <SecretValue label={field.label} value={text} />
              </FreshOnReturn>
            ) : (
              text
            )}
          </Fact>
        );
      })}
      {extras.map(([label, value]) => (
        <Fact key={label} label={label}>
          {value}
        </Fact>
      ))}
    </dl>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right font-semibold wrap-break-word">
        {children}
      </dd>
    </div>
  );
}
