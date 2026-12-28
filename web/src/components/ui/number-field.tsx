"use client";

import { useId, useRef, type ChangeEvent } from "react";
import { changeValue } from "@/utils/native-input";
import { control, Frame, useFieldError, type FieldProps } from "./field";

const button =
  "grid size-10 place-items-center rounded-xl bg-segment text-xl leading-none font-bold text-silver transition hover:bg-white/30 active:scale-95 disabled:opacity-40";

/** Angka bulat dengan tombol kurang dan tambah. */
export function NumberField({
  label,
  name,
  hint,
  value,
  min,
  max,
  step = 1,
  required,
  onChange,
}: FieldProps & {
  value: string;
  min: number;
  max: number;
  /** Perubahan setiap kali tombolnya ditekan. Angka lain tetap bisa diketik. */
  step?: number;
  required?: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const { error, clearError, showInvalid } = useFieldError();
  const nudge = (change: number) => {
    const next = Math.round(Number(value) || 0) + change;
    changeValue(input.current!, String(Math.min(max, Math.max(min, next))));
  };
  return (
    <Frame
      id={id}
      label={label}
      hint={hint}
      error={error}
      action={
        <span className="flex gap-1.5">
          <button
            type="button"
            aria-label={`Kurangi ${label.toLowerCase()}`}
            disabled={Number(value) <= min}
            onClick={() => nudge(-step)}
            className={button}
          >
            −
          </button>
          <button
            type="button"
            aria-label={`Tambah ${label.toLowerCase()}`}
            disabled={Number(value) >= max}
            onClick={() => nudge(step)}
            className={button}
          >
            +
          </button>
        </span>
      }
    >
      <input
        ref={input}
        id={id}
        type="number"
        inputMode="numeric"
        name={name}
        value={value}
        min={min}
        max={max}
        required={required}
        aria-describedby={error || hint ? `${id}-hint` : undefined}
        aria-invalid={Boolean(error)}
        className={control}
        onInvalid={showInvalid}
        onChange={(event) => {
          clearError();
          onChange(event);
        }}
      />
    </Frame>
  );
}
