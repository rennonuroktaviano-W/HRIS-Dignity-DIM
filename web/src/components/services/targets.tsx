"use client";

import { useState } from "react";
import {
  addTargetAction,
  deleteTargetAction,
  saveTargetAction,
} from "@/app/(admin)/layanan/actions";
import { ComboField } from "@/components/ui/combo-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { PerformanceTarget } from "@/types/services";
import { ProgressBar } from "./progress-bar";

const MAX_VALUE = 1_000_000_000_000;

/** Contoh yang umum di perusahaan asuransi. Nama lain tetap bisa diketik. */
const NAMES = [
  "Polis baru",
  "Premi terkumpul",
  "Kunjungan nasabah",
  "Perpanjangan polis",
  "Klaim diproses",
];
const UNITS = ["polis", "rupiah", "kunjungan", "klaim", "nasabah"];

const readable = (value: number, unit: string) =>
  unit.toLowerCase() === "rupiah"
    ? `Rp${value.toLocaleString("id-ID")}`
    : `${value.toLocaleString("id-ID")} ${unit}`;

export function TargetForm({
  employeeId,
  period,
}: {
  employeeId: number;
  period: string;
}) {
  // Formulir dibuat ulang setelah tersimpan, supaya isiannya kosong lagi.
  const [saved, setSaved] = useState(0);
  const { run, isPending, error } = useServerAction(addTargetAction, () =>
    setSaved((count) => count + 1),
  );
  return (
    <form
      key={saved}
      className={`${panel} grid gap-4`}
      onSubmit={(event) => {
        event.preventDefault();
        run(employeeId, period, new FormData(event.currentTarget));
      }}
    >
      <h2 className="font-display text-[21px] leading-7 font-bold">Tambah target</h2>
      <ComboField
        label="Nama target"
        name="name"
        suggestions={NAMES}
        maxLength={100}
        required
      />
      <ComboField
        label="Satuan"
        name="unit"
        suggestions={UNITS}
        maxLength={30}
        required
      />
      <TextField
        label="Target"
        name="target"
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_VALUE}
        required
      />
      <SaveBar
        label="Tambah"
        savedNote={saved > 0 ? "Target tersimpan" : ""}
        isPending={isPending}
        error={error}
      />
    </form>
  );
}

export function TargetRow({ target }: { target: PerformanceTarget }) {
  const [note, setNote] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const save = useServerAction(saveTargetAction, () => setNote("Tersimpan"));
  const remove = useServerAction(deleteTargetAction, () =>
    setIsDeleting(false),
  );
  return (
    <li className="grid gap-4 rounded-[20px] bg-field p-4 *:[--field:var(--canvas)]">
      <div>
        <b className="block wrap-break-word">{target.name}</b>
        <ProgressBar
          percent={Math.round((target.actual / target.target) * 100)}
          label={`${readable(target.actual, target.unit)} dari ${readable(target.target, target.unit)}`}
        />
      </div>
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          setNote("");
          const form = new FormData(event.currentTarget);
          save.run(
            target.id,
            Number(form.get("target")),
            Number(form.get("actual")),
          );
        }}
      >
        <TextField
          label={`Tercapai (${target.unit})`}
          name="actual"
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX_VALUE}
          defaultValue={target.actual}
          required
        />
        <TextField
          label={`Target (${target.unit})`}
          name="target"
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX_VALUE}
          defaultValue={target.target}
          required
        />
        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          <SaveBar
            label="Simpan"
            savedNote={note}
            isPending={save.isPending}
            error={save.error}
          />
          <button
            type="button"
            aria-label={`Hapus target ${target.name}`}
            onClick={() => setIsDeleting(true)}
            className={buttons.danger}
          >
            Hapus
          </button>
        </div>
      </form>
      {isDeleting && (
        <ConfirmDialog
          title={`Hapus target ${target.name}?`}
          text="Target dan pencapaiannya hilang dan tidak bisa dikembalikan."
          confirmLabel="Hapus"
          isPending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.run(target.id)}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </li>
  );
}
