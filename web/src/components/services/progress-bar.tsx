/** Batang pencapaian. Lebih dari 100 persen tetap ditulis angkanya. */
export function ProgressBar({
  percent,
  label,
}: {
  percent: number;
  /** Kosong kalau angkanya sudah ditulis di dekatnya. */
  label?: string;
}) {
  return (
    <span className="block min-w-0">
      {label && (
        <span className="mb-1 flex justify-between gap-3 text-sm">
          <span className="min-w-0 text-muted wrap-break-word">{label}</span>
          <b>{percent}%</b>
        </span>
      )}
      <span
        aria-hidden="true"
        className="block h-2.5 overflow-hidden rounded-full bg-tint"
      >
        <span
          className={`block h-full animate-fill rounded-full ${percent >= 100 ? "bg-success" : "bg-primary"}`}
          style={{ width: `${Math.min(100, percent)}%` }}
        />
      </span>
    </span>
  );
}
