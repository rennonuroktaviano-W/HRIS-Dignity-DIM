const button =
  "inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-bold whitespace-nowrap transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60";

export const buttons = {
  primary: `${button} bg-accent text-ink hover:bg-silver`,
  soft: `${button} bg-segment text-content hover:bg-white/30`,
  danger: `${button} bg-danger-soft text-danger hover:bg-danger/30`,
};

export const panel = "glass rounded-[26px] p-5 sm:p-6";
