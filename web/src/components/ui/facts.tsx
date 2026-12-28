import type { ReactNode } from "react";

/** Daftar label dan isi. Baris yang isinya kosong tidak ditampilkan. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-3 text-[15px]">
      {rows.map(
        ([label, value]) =>
          value != null && (
            <div key={label} className="flex justify-between gap-4">
              <dt className="shrink-0 text-muted">{label}</dt>
              <dd className="min-w-0 text-right font-semibold wrap-break-word whitespace-pre-line">
                {value}
              </dd>
            </div>
          ),
      )}
    </dl>
  );
}
