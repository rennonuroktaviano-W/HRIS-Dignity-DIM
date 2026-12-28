"use client";

import { useState } from "react";
import { saveScheduleAction } from "@/app/(admin)/kantor/actions";
import { SelectField, TextField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import { TIMEZONE_LABELS } from "@/utils/timezones";

export function ScheduleForm({
  workStart,
  workEnd,
  timezone,
}: {
  workStart: string;
  workEnd: string;
  timezone: string;
}) {
  const [isSaved, setIsSaved] = useState(false);
  const { run, isPending, error } = useServerAction(saveScheduleAction, () =>
    setIsSaved(true),
  );
  return (
    <form
      method="post"
      onChange={() => setIsSaved(false)}
      onSubmit={(event) => {
        event.preventDefault();
        run(new FormData(event.currentTarget));
      }}
      className={`${panel} grid gap-4`}
    >
      <div>
        <h2 className="text-[19px] font-bold">Jam kerja</h2>
        <p className="mt-0.5 text-[15px] text-muted">
          Senin sampai Jumat. Absen setelah jam masuk tercatat terlambat. Absen
          yang sudah masuk tidak berubah.
        </p>
      </div>
      <TextField
        label="Jam masuk"
        name="workStart"
        type="time"
        defaultValue={workStart}
        required
      />
      <TextField
        label="Jam pulang"
        name="workEnd"
        type="time"
        defaultValue={workEnd}
        required
      />
      <SelectField label="Zona waktu" name="timezone" defaultValue={timezone}>
        {Object.entries(TIMEZONE_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <SaveBar
        label="Simpan jam kerja"
        savedNote={isSaved ? "Jam kerja tersimpan" : ""}
        isPending={isPending}
        error={error}
      />
    </form>
  );
}
