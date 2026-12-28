/** Batang pencapaian. Lebih dari 100 persen tetap ditulis angkanya. */
export function ProgressBar({
  percent,
  label,
}: {
  percent: number;
  label: string;
}) {
  return (
    <span className="block min-w-0">
      <span className="mb-1 flex justify-between gap-3 text-sm">
        <span className="min-w-0 text-muted wrap-break-word">{label}</span>
        <b>{percent}%</b>
      </span>
      <span
        aria-hidden="true"
        className="block h-2.5 overflow-hidden rounded-full bg-segment"
      >
        <span
          className={`block h-full rounded-full ${percent >= 100 ? "bg-success" : "bg-accent"}`}
          style={{ width: `${Math.min(100, percent)}%` }}
        />
      </span>
    </span>
  );
}
