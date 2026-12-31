/** Contoh garis di samping namanya. */
export function LineSample({ isDashed = false }: { isDashed?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 8"
      fill="none"
      strokeLinecap="round"
      strokeWidth={isDashed ? 3 : 4}
      strokeDasharray={isDashed ? "7 8" : undefined}
      className={`h-2 w-11 shrink-0 ${isDashed ? "stroke-coordination" : "stroke-primary"}`}
    >
      <path d="M3 4H41" />
    </svg>
  );
}

/** Arti garisnya, dan tombol untuk menyembunyikan garis koordinasi. */
export function CoordinationLegend({
  hasCommand,
  isEmpty,
  isShown,
  onChange,
}: {
  /** Hanya pohon yang menggambar garis komando. */
  hasCommand: boolean;
  isEmpty: boolean;
  isShown: boolean;
  onChange: (isShown: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 text-[15px] font-semibold">
      {hasCommand && (
        <span className="flex items-center gap-2.5">
          <LineSample />
          Garis komando
        </span>
      )}
      <span className="flex items-center gap-2.5">
        <LineSample isDashed />
        Garis koordinasi
      </span>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 sm:ml-auto">
        <input
          type="checkbox"
          checked={isShown}
          onChange={(event) => onChange(event.target.checked)}
          className="size-5"
        />
        Tampilkan garis koordinasi
      </label>
      {isEmpty && (
        <p className="w-full text-sm font-normal text-muted">
          Belum ada garis koordinasi. Klik orangnya, lalu isi Koordinasi kepada.
        </p>
      )}
    </div>
  );
}
