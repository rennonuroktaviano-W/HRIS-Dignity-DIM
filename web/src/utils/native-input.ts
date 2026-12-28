import { longDate } from "./format";

export type NativeField =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

/**
 * Mengisi kolom asli dari tampilan buatan sendiri. Formulir dan React
 * menerimanya sama seperti saat pengguna mengisi langsung.
 */
export function changeValue(
  field: HTMLInputElement | HTMLSelectElement,
  value: string,
) {
  const prototype =
    field instanceof HTMLSelectElement
      ? HTMLSelectElement.prototype
      : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, "value")!.set!.call(field, value);
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
}

/** Kolom pertama yang perlu dibetulkan di formulirnya. */
export function isFirstInvalid(field: NativeField): boolean {
  const first = Array.from(field.form?.elements ?? []).find(
    (item) =>
      "validity" in item &&
      (item as NativeField).willValidate &&
      !(item as NativeField).validity.valid,
  );
  return first === field;
}

/** Pesan singkat pengganti balon bawaan browser. */
export function invalidMessage(field: NativeField): string {
  const { validity } = field;
  if (validity.badInput) return "Isi dengan angka";
  if (validity.valueMissing) {
    return field instanceof HTMLSelectElement ? "Pilih salah satu" : "Wajib diisi";
  }
  if (!(field instanceof HTMLInputElement)) return field.validationMessage;
  const limit = (value: string) =>
    field.type === "date" ? longDate(value) : value;
  if (validity.rangeUnderflow) return `Paling kecil ${limit(field.min)}`;
  if (validity.rangeOverflow) return `Paling besar ${limit(field.max)}`;
  if (validity.stepMismatch) return "Isi dengan angka bulat";
  if (validity.tooShort) return `Minimal ${field.minLength} karakter`;
  if (validity.patternMismatch && field.title) return `Isi ${field.title}`;
  if (validity.typeMismatch && field.type === "email") {
    return "Alamat email belum benar";
  }
  return field.validationMessage;
}
