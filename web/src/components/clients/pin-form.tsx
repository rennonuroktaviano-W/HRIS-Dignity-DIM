"use client";

import { useState } from "react";
import { changePinAction } from "@/app/(pemilik)/pemilik/pin/actions";
import { TextField } from "@/components/ui/field";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

const FIELDS = [
  ["current", "PIN sekarang", "current-password"],
  ["next", "PIN baru", "new-password"],
  ["repeat", "Ulangi PIN baru", "new-password"],
] as const;

export function PinForm() {
  // Isian dikosongkan setelah tersimpan.
  const [saves, setSaves] = useState(0);
  const { run, isPending, error } = useServerAction(changePinAction, () =>
    setSaves((count) => count + 1),
  );
  return (
    <form
      key={saves}
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        run(new FormData(event.currentTarget));
      }}
      className={`${panel} grid max-w-md gap-3`}
    >
      {FIELDS.map(([name, label, autoComplete]) => (
        <TextField
          key={name}
          label={label}
          name={name}
          type="password"
          inputMode="numeric"
          pattern="[0-9]{4}"
          title="4 angka"
          maxLength={4}
          autoComplete={autoComplete}
          required
        />
      ))}
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
      <button type="submit" disabled={isPending} className={buttons.primary}>
        {isPending ? "Menyimpan..." : "Simpan PIN"}
      </button>
      <p role="status" className="text-sm text-success empty:hidden">
        {saves > 0 && !error && !isPending && "PIN baru tersimpan"}
      </p>
    </form>
  );
}
