"use client";

import { useState } from "react";
import { ComboField } from "@/components/ui/combo-field";
import { DateField } from "@/components/ui/date-field";
import { CheckField, TextField } from "@/components/ui/field";
import { SelectField } from "@/components/ui/select-field";
import { isFilled, type Field, type Row } from "@/utils/employee-record";
import { amountOf, amountText, MAX_AMOUNT } from "@/utils/payroll";

/** Pemisah boleh ikut ditulis, server yang membuangnya. */
const digitsPattern = ([min, max]: readonly [number, number]) =>
  `(?:[\\s.\\-]*[0-9]){${min},${max}}[\\s.\\-]*`;

/** Semua isian dari satu kelompok. Namanya diawali `prefix`. */
export function FieldInputs({
  prefix,
  fields,
  values,
  today,
}: {
  prefix: string;
  fields: readonly Field[];
  values: Row;
  today: string;
}) {
  return (
    <div className="grid items-start gap-3 md:grid-cols-2">
      {fields.map((field) => (
        <FieldInput
          key={field.name}
          prefix={prefix}
          field={field}
          values={values}
          today={today}
        />
      ))}
    </div>
  );
}

function FieldInput({
  prefix,
  field,
  values,
  today,
}: {
  prefix: string;
  field: Field;
  values: Row;
  today: string;
}) {
  const saved = values[field.name];
  const defaultValue = isFilled(saved) ? String(saved) : "";
  const common = {
    label: field.label,
    name: `${prefix}.${field.name}`,
    hint: field.hint,
    required: field.isRequired,
  };
  switch (field.kind) {
    case "check":
      return (
        <CheckField
          label={field.label}
          name={common.name}
          hint={field.hint}
          defaultChecked={Boolean(saved)}
        />
      );
    case "date":
      return (
        <DateField
          {...common}
          defaultValue={defaultValue}
          max={field.isPast ? today : undefined}
        />
      );
    case "choice": {
      const options = Object.entries(field.options).map(([value, label]) => ({
        value,
        label,
      }));
      return field.isRequired ? (
        <SelectField
          {...common}
          defaultValue={defaultValue}
          placeholder="Pilih"
          options={options}
        />
      ) : (
        <SelectField
          {...common}
          defaultValue={defaultValue}
          options={[{ value: "", label: "Belum diisi" }, ...options]}
        />
      );
    }
    case "money":
      return <MoneyInput {...common} defaultValue={defaultValue} />;
    case "text":
      return field.suggestions ? (
        <ComboField
          {...common}
          defaultValue={defaultValue}
          maxLength={field.max}
          suggestions={[...field.suggestions]}
        />
      ) : (
        <TextField
          {...common}
          defaultValue={defaultValue}
          maxLength={field.max}
          autoComplete="off"
        />
      );
    case "digits": {
      const [min, max] = field.length;
      return (
        <TextField
          {...common}
          defaultValue={defaultValue}
          inputMode="numeric"
          autoComplete="off"
          pattern={digitsPattern(field.length)}
          title={`${min === max ? min : `${min} sampai ${max}`} angka`}
        />
      );
    }
    case "phone":
      return (
        <TextField
          {...common}
          defaultValue={defaultValue}
          type="tel"
          autoComplete="off"
          maxLength={25}
        />
      );
    case "email":
      return (
        <TextField
          {...common}
          defaultValue={defaultValue}
          type="email"
          autoComplete="off"
          maxLength={150}
        />
      );
    case "number":
      return (
        <TextField
          {...common}
          defaultValue={defaultValue}
          type="number"
          inputMode={field.hasDecimals ? "decimal" : "numeric"}
          min={field.min}
          max={field.max}
          step={field.hasDecimals ? "any" : 1}
        />
      );
  }
}

/** Isian rupiah dengan titik ribuan. Boleh kosong. */
function MoneyInput({
  defaultValue,
  ...props
}: {
  label: string;
  name: string;
  hint?: string;
  required?: boolean;
  defaultValue: string;
}) {
  const [value, setValue] = useState(
    defaultValue && amountText(Number(defaultValue)),
  );
  return (
    <TextField
      {...props}
      inputMode="numeric"
      autoComplete="off"
      value={value}
      onChange={({ target }) =>
        setValue(
          /\d/.test(target.value)
            ? amountText(Math.min(MAX_AMOUNT, amountOf(target.value)))
            : "",
        )
      }
    />
  );
}
