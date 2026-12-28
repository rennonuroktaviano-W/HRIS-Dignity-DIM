"use client";

import { useState } from "react";
import { saveQuotaAction } from "@/app/(admin)/cuti/actions";
import { quotaColumns } from "@/components/leave/quota-columns";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { listQuotas } from "@/lib/server/admin/quotas";
import { invalidMessage } from "@/utils/native-input";
import { PersonAvatar } from "@/components/ui/person-avatar";

type Row = Awaited<ReturnType<typeof listQuotas>>["rows"][number];

export function QuotaRow({ row, year }: { row: Row; year: number }) {
  // Null berarti angkanya belum diubah di layar.
  const [draft, setDraft] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [invalid, setInvalid] = useState("");
  const save = useServerAction(saveQuotaAction, () => {
    setDraft(null);
    setIsSaved(true);
  });
  const left = row.quota - row.used;
  const facts = [
    { label: "Terpakai", value: `${row.used} hari` },
    { label: "Menunggu", value: `${row.pending} hari` },
    {
      label: "Sisa",
      value: left < 0 ? `Lebih ${-left} hari` : `${left} hari`,
      isOver: left < 0,
    },
  ];
  return (
    <li
      className={`grid gap-3 px-5 py-3 text-[15px] leading-[21px] ${quotaColumns}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <PersonAvatar name={row.name} picture={row.picture} />
        <p className="min-w-0">
          <b className="block wrap-break-word">{row.name}</b>
          <span className="block text-[13px] text-muted">{row.position}</span>
        </p>
      </div>
      <dl className="grid grid-cols-3 gap-3 lg:contents">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-[13px] text-muted lg:sr-only">{fact.label}</dt>
            <dd className={fact.isOver ? "font-bold text-danger" : ""}>
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setIsSaved(false);
          save.run(row.id, year, Number(draft ?? row.quota));
        }}
      >
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            required
            min={0}
            max={60}
            value={draft ?? row.quota}
            onInvalid={(event) => {
              event.preventDefault();
              setInvalid(invalidMessage(event.currentTarget));
            }}
            onChange={(event) => {
              setInvalid("");
              setDraft(event.target.value);
              setIsSaved(false);
            }}
            aria-label={`Jatah cuti ${row.name}`}
            className="h-12 w-20 rounded-2xl border border-transparent bg-field px-3 text-center text-base font-bold outline-none focus:border-primary focus:ring-2 focus:ring-primary"
          />
          <span className="text-muted">hari</span>
          <button
            type="submit"
            disabled={
              save.isPending || draft === null || draft === String(row.quota)
            }
            aria-label={`Simpan jatah ${row.name}`}
            className={`${buttons.soft} ml-auto`}
          >
            {save.isPending ? "Menyimpan" : "Simpan"}
          </button>
        </div>
        {invalid || save.error ? (
          <p role="alert" className="mt-1 text-[13px] text-danger">
            {invalid || save.error}
          </p>
        ) : (
          <p
            role="status"
            className={`mt-1 text-[13px] empty:hidden ${isSaved ? "font-semibold text-success" : "text-muted"}`}
          >
            {isSaved
              ? "Jatah tersimpan"
              : row.isDefault
                ? "Belum diatur, dihitung segini"
                : ""}
          </p>
        )}
      </form>
    </li>
  );
}
