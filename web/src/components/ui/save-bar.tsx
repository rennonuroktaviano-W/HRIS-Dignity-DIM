import { buttons } from "./styles";

/** Tombol simpan dengan pesan hasilnya. */
export function SaveBar({
  label,
  savedNote,
  isPending,
  error,
}: {
  label: string;
  /** Kosong kalau belum tersimpan. */
  savedNote: string;
  isPending: boolean;
  error: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <button type="submit" disabled={isPending} className={buttons.primary}>
        {isPending ? "Menyimpan..." : label}
      </button>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : (
        <p role="status" className="text-sm font-semibold text-success">
          {savedNote}
        </p>
      )}
    </div>
  );
}
