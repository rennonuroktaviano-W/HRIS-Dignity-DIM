const button =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-bold whitespace-nowrap transition active:scale-[0.94] disabled:pointer-events-none disabled:opacity-60";

export const buttons = {
  primary: `${button} bg-deep text-white hover:bg-deep-light`,
  highlight: `${button} bg-highlight text-content hover:brightness-95`,
  soft: `${button} bg-tint text-content hover:bg-line`,
  /** Untuk tombol di atas kotak berwarna. */
  white: `${button} bg-surface text-content hover:bg-highlight-soft`,
  danger: `${button} bg-danger-soft text-danger hover:brightness-95`,
};

export const panel = "panel rounded-[28px] p-5 sm:p-6";

/** Judul bagian di dalam halaman. */
export const heading = "font-display text-[21px] leading-7 font-bold";

/** Daftar berbingkai: judul kolom, lalu satu baris per data. */
export const list = {
  frame: "overflow-hidden rounded-[24px] border border-line",
  head: "hidden h-12 items-center border-b border-line px-5 text-[13px] text-muted lg:grid",
  body: "stagger divide-y divide-line",
  row: "min-h-17 px-5 py-3 text-[15px] leading-[21px] transition hover:bg-canvas active:scale-[0.985]",
  empty:
    "rounded-[24px] border border-line px-4 py-10 text-center text-muted",
};
