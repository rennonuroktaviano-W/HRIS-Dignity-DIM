import type { ComponentProps, ReactNode } from "react";

const control =
  "block h-6 w-full bg-transparent text-base font-semibold text-brand-navy outline-none placeholder:font-normal placeholder:text-muted";

type FieldProps = {
  label: string;
  name: string;
  hint?: string;
};

function Frame({
  label,
  name,
  hint,
  children,
}: FieldProps & { children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="rounded-[18px] border-2 border-transparent bg-field px-4 py-2 transition focus-within:border-brand focus-within:bg-white">
        <label htmlFor={name} className="block text-xs leading-[17px] text-muted">
          {label}
        </label>
        {children}
      </div>
      {hint && (
        <p id={`${name}-hint`} className="mt-1.5 px-1 text-[13px] text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  ...input
}: FieldProps & ComponentProps<"input">) {
  return (
    <Frame label={label} name={input.name} hint={hint}>
      <input
        id={input.name}
        aria-describedby={hint && `${input.name}-hint`}
        className={control}
        {...input}
      />
    </Frame>
  );
}

export function TextAreaField({
  label,
  hint,
  ...textarea
}: FieldProps & ComponentProps<"textarea">) {
  return (
    <Frame label={label} name={textarea.name} hint={hint}>
      <textarea
        id={textarea.name}
        aria-describedby={hint && `${textarea.name}-hint`}
        className="block w-full resize-y bg-transparent text-base leading-7 text-brand-navy outline-none placeholder:text-muted"
        {...textarea}
      />
    </Frame>
  );
}

export function SelectField({
  label,
  hint,
  children,
  ...select
}: FieldProps & ComponentProps<"select">) {
  return (
    <Frame label={label} name={select.name} hint={hint}>
      <select
        id={select.name}
        aria-describedby={hint && `${select.name}-hint`}
        className={control}
        {...select}
      >
        {children}
      </select>
    </Frame>
  );
}

export function CheckField({
  label,
  hint,
  ...input
}: FieldProps & ComponentProps<"input">) {
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-[18px] bg-field px-4 py-3">
      <input
        type="checkbox"
        className="size-6 shrink-0 accent-brand"
        {...input}
      />
      <span>
        <span className="block text-[15px] font-semibold">{label}</span>
        {hint && <span className="block text-[13px] text-muted">{hint}</span>}
      </span>
    </label>
  );
}
