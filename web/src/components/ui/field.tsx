"use client";

import {
  useId,
  useState,
  type ComponentProps,
  type InvalidEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  invalidMessage,
  isFirstInvalid,
  type NativeField,
} from "@/utils/native-input";
import { Icon, type IconName } from "./icon";

export const control =
  "block h-6 w-full bg-transparent text-left text-base font-semibold text-content outline-none placeholder:font-normal placeholder:text-muted";

export type FieldProps = {
  label: string;
  name: string;
  hint?: string;
};

/** Pesan salah di bawah isian, pengganti balon bawaan browser. */
export function useFieldError() {
  const [error, setError] = useState("");
  return {
    error,
    clearError: () => setError(""),
    /** `focus` diisi kalau yang terlihat bukan kolom aslinya. */
    showInvalid: (event: InvalidEvent<NativeField>, focus?: HTMLElement | null) => {
      event.preventDefault();
      const field = event.currentTarget;
      setError(invalidMessage(field));
      if (isFirstInvalid(field)) (focus ?? field).focus();
    },
  };
}

export function Frame({
  id,
  label,
  hint,
  error,
  frameRef,
  icon,
  action,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  frameRef?: Ref<HTMLDivElement>;
  icon?: IconName;
  /** Tombol atau ikon di sisi kanan. */
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div
        ref={frameRef}
        className={`relative flex items-center gap-2 rounded-[20px] border-2 px-4 py-2 transition focus-within:border-primary has-[input:disabled]:opacity-60 ${
          error ? "border-danger bg-danger-soft" : "border-transparent bg-field"
        }`}
      >
        {icon && (
          <span className="mr-1 text-primary">
            <Icon name={icon} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <label
            id={`${id}-label`}
            htmlFor={id}
            className="block text-xs leading-[17px] text-muted"
          >
            {label}
          </label>
          {children}
        </div>
        {action}
      </div>
      {error ? (
        <p
          id={`${id}-hint`}
          role="alert"
          className="mt-1.5 px-1 text-[13px] font-semibold text-danger"
        >
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 px-1 text-[13px] text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  icon,
  action,
  onChange,
  ...input
}: FieldProps & ComponentProps<"input"> & {
    icon?: IconName;
    action?: ReactNode;
  }) {
  const id = useId();
  const { error, clearError, showInvalid } = useFieldError();
  return (
    <Frame id={id} label={label} hint={hint} error={error} icon={icon} action={action}>
      <input
        id={id}
        aria-describedby={error || hint ? `${id}-hint` : undefined}
        aria-invalid={Boolean(error)}
        className={control}
        onInvalid={showInvalid}
        onChange={(event) => {
          clearError();
          onChange?.(event);
        }}
        {...input}
      />
    </Frame>
  );
}

export function TextAreaField({
  label,
  hint,
  onChange,
  rows = 3,
  ...textarea
}: FieldProps & ComponentProps<"textarea">) {
  const id = useId();
  const { error, clearError, showInvalid } = useFieldError();
  return (
    <Frame id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        rows={rows}
        style={{ minHeight: rows * 28 }}
        aria-describedby={error || hint ? `${id}-hint` : undefined}
        aria-invalid={Boolean(error)}
        // Tingginya mengikuti isi kalau browsernya mendukung.
        className="block field-sizing-content max-h-[60vh] w-full resize-y bg-transparent text-base leading-7 text-content outline-none placeholder:text-muted supports-[field-sizing:content]:resize-none"
        onInvalid={showInvalid}
        onChange={(event) => {
          clearError();
          onChange?.(event);
        }}
        {...textarea}
      />
    </Frame>
  );
}

export function CheckField({
  label,
  hint,
  ...input
}: FieldProps & ComponentProps<"input">) {
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-[20px] border-2 border-transparent bg-field px-4 py-2.5 transition hover:border-line has-checked:border-primary has-disabled:cursor-not-allowed has-disabled:opacity-60">
      <input type="checkbox" className="size-6" {...input} />
      <span>
        <span className="block text-[15px] font-semibold">{label}</span>
        {hint && <span className="block text-[13px] text-muted">{hint}</span>}
      </span>
    </label>
  );
}
