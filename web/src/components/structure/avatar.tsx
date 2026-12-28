const COLORS = ["#2f5099", "#4b556a", "#1f3869", "#5d6980", "#3a5a8c", "#6a5f78"];

/** Inisial dengan warna tetap untuk setiap orang. */
export function Avatar({ id, name }: { id: number; name: string }) {
  const words = name.trim().split(/\s+/);
  const initials = (words[0][0] + (words[1]?.[0] ?? "")).toUpperCase();
  return (
    <span
      aria-hidden="true"
      style={{ background: COLORS[id % COLORS.length] }}
      className="grid size-11 shrink-0 place-items-center rounded-full text-[15px] font-bold text-white"
    >
      {initials}
    </span>
  );
}
