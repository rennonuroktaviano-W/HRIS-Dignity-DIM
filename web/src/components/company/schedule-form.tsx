"use client";

import { useState } from "react";
import { saveScheduleAction } from "@/app/(admin)/kantor/actions";
import { SaveBar } from "@/components/ui/save-bar";
import { SelectField } from "@/components/ui/select-field";
import { panel } from "@/components/ui/styles";
import { TimeField } from "@/components/ui/time-field";
import { useServerAction } from "@/hooks/use-server-action";
import { TIMEZONE_OPTIONS } from "@/utils/timezones";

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
        <h2 className="font-display text-[21px] leading-7 font-bold">Jam kerja</h2>
        <p className="mt-0.5 text-[15px] text-muted">
          Senin sampai Jumat. Absen setelah jam masuk tercatat terlambat. Absen
          yang sudah masuk tidak berubah.
        </p>
      </div>
      <TimeField
        label="Jam masuk"
        name="workStart"
        defaultValue={workStart}
        required
      />
      <TimeField
        label="Jam pulang"
        name="workEnd"
        defaultValue={workEnd}
        required
      />
      <SelectField
        label="Zona waktu"
        name="timezone"
        defaultValue={timezone}
        options={TIMEZONE_OPTIONS}
      />
      <SaveBar
        label="Simpan jam kerja"
        savedNote={isSaved ? "Jam kerja tersimpan" : ""}
        isPending={isPending}
        error={error}
      />
    </form>
  );
}
