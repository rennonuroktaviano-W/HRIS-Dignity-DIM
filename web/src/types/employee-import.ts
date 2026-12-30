/** Satu baris Excel beserta pasangannya di web. */
export type ImportPerson = {
  row: number;
  name: string;
  position: string | null;
  /** Karyawan yang NIK atau namanya sama persis. */
  matchedId: number | null;
  /** Nama yang mirip, perlu dipastikan HR. */
  suggestedId: number | null;
  problems: string[];
};

export type ImportCandidate = { id: number; name: string; number: string };

export type ImportPreview = {
  people: ImportPerson[];
  /** Karyawan di web yang belum punya pasangan di Excel. */
  candidates: ImportCandidate[];
};
