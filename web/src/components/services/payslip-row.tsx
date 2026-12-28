"use client";

import { useRef, useState } from "react";
import {
  deletePayslipAction,
  savePayslipAction,
} from "@/app/(admin)/layanan/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { listCompanyPayslips } from "@/lib/server/admin/payslips";
import { fileSize, longMonth } from "@/utils/format";
import { pdfProblem } from "@/utils/pdf";
import { PersonAvatar } from "@/components/ui/person-avatar";

type Row = Awaited<ReturnType<typeof listCompanyPayslips>>["rows"][number];

export function PayslipRow({ row, period }: { row: Row; period: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const save = useServerAction(savePayslipAction);
  const remove = useServerAction(deletePayslipAction, () =>
    setIsDeleting(false),
  );

  function upload(file: File) {
    const message = pdfProblem(file);
    setProblem(message);
    if (message) return;
    const form = new FormData();
    form.set("employeeId", String(row.employeeId));
    form.set("period", period);
    form.set("file", file);
    save.run(form);
  }

  return (
    <li className="flex flex-wrap items-center gap-3 px-5 py-3">
      <PersonAvatar name={row.name} picture={row.picture} />
      <div className="min-w-0 flex-1 basis-44">
        <b className="block wrap-break-word">{row.name}</b>
        <span className="text-[13px] text-muted">
          NIK {row.number}
          {row.size !== null && `, PDF ${fileSize(row.size)}`}
        </span>
        <p role="alert" className="text-sm text-danger empty:hidden">
          {problem || save.error}
        </p>
      </div>
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        aria-label={`Slip gaji ${row.name}`}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) upload(file);
        }}
      />
      {row.id !== null && (
        <a
          href={`/layanan/slip-gaji/${row.id}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`Buka slip ${row.name}`}
          className={buttons.soft}
        >
          Buka
        </a>
      )}
      <button
        type="button"
        disabled={save.isPending}
        aria-label={`${row.id === null ? "Unggah" : "Ganti"} slip ${row.name}`}
        onClick={() => input.current?.click()}
        className={row.id === null ? buttons.primary : buttons.soft}
      >
        {save.isPending ? "Mengunggah" : row.id === null ? "Unggah" : "Ganti"}
      </button>
      {row.id !== null && (
        <button
          type="button"
          aria-label={`Hapus slip ${row.name}`}
          onClick={() => setIsDeleting(true)}
          className={buttons.danger}
        >
          Hapus
        </button>
      )}
      {isDeleting && row.id !== null && (
        <ConfirmDialog
          title={`Hapus slip ${row.name}?`}
          text={`Slip gaji ${longMonth(period)} hilang dari aplikasinya dan tidak bisa dikembalikan.`}
          confirmLabel="Hapus"
          isPending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.run(row.id!)}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </li>
  );
}
