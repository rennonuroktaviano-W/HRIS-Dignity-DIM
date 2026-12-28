import type { CSSProperties } from "react";

/** Angka yang berhitung naik saat muncul. Pembaca layar langsung mendapat hasilnya. */
export const CountUp = ({ value }: { value: number }) => (
  <>
    <span
      aria-hidden="true"
      className="count-up"
      style={{ "--to": value } as CSSProperties}
    />
    <span className="sr-only">{value}</span>
  </>
);
