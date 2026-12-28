const button =
  "inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-bold whitespace-nowrap transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60";

export const buttons = {
  primary: `${button} bg-brand text-white hover:bg-brand-dark`,
  soft: `${button} bg-segment text-brand-navy hover:bg-[#cbd8ee]`,
  danger: `${button} bg-danger-soft text-danger hover:bg-[#f6d1ce]`,
};

export const panel = "rounded-[26px] bg-white p-5 sm:p-6";
