"use client";

import { useState } from "react";
import { saveAllQuotasAction } from "@/app/(admin)/cuti/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextField } from "@/components/ui/field";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

/** Mengisi jatah yang sama untuk semua karyawan aktif. */
export function QuotaAllForm({
  year,
  employees,
}: {
  year: number;
  employees: number;
}) {
  const [days, setDays] = useState("12");
  const [isAsking, setIsAsking] = useState(false);
  const [note, setNote] = useState("");
  const save = useServerAction(saveAllQuotasAction, () => {
    setIsAsking(false);
    setNote(`Jatah ${employees} karyawan tersimpan`);
  });
  return (
    <section className={panel}>
      <h2 className="text-lg font-bold">Samakan untuk semua</h2>
      <p className="text-sm text-muted">
        Isi jatah {year} semua karyawan aktif sekaligus. Setelah itu tiap orang
        masih bisa diubah.
      </p>
      <form
        className="mt-4 flex flex-wrap items-center gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setNote("");
          setIsAsking(true);
        }}
      >
        <div className="w-40">
          <TextField
            label="Jatah (hari)"
            name="days"
            type="number"
            inputMode="numeric"
            required
            min={0}
            max={60}
            value={days}
            onChange={(event) => setDays(event.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={employees === 0}
          className={buttons.primary}
        >
          Terapkan ke semua
        </button>
        <p role="status" className="text-sm font-semibold text-success">
          {note}
        </p>
      </form>
      {isAsking && (
        <ConfirmDialog
          title="Samakan jatah cuti?"
          text={`Jatah ${year} untuk ${employees} karyawan aktif menjadi ${days} hari. Jatah yang sudah diatur satu per satu ikut berubah.`}
          confirmLabel="Ya, samakan"
          isPending={save.isPending}
          error={save.error}
          onConfirm={() => save.run(year, Number(days))}
          onClose={() => setIsAsking(false)}
        />
      )}
    </section>
  );
}
