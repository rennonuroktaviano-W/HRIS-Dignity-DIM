import type { ReactNode } from "react";
import type { OrgCoordination, OrgData, OrgPerson } from "@/types/structure";
import type { buildOrgTree } from "@/utils/org-tree";

export type Company = { name: string; logo: string | null };

/** Bagian struktur yang bisa dibuka untuk diubah. */
export type OrgUnit = { type: "division" | "department"; id: number };

/** Dipakai semua mode, supaya cara membuka dan mencarinya sama. */
export type StructureViewProps = {
  data: OrgData;
  tree: ReturnType<typeof buildOrgTree>;
  company: Company;
  /** Garis koordinasi yang tampil. Kosong kalau sedang disembunyikan. */
  coordinations: OrgCoordination[];
  /** Orang yang panelnya terbuka. */
  selected: OrgPerson | undefined;
  /** Panel orang terpilih. */
  panel: ReactNode;
  /** Animasi pembuka hanya diputar sebelum halaman ini disentuh. */
  isFresh: boolean;
  onTouch: () => void;
  onSelect: (person: OrgPerson) => void;
  onOpenUnit: (unit: OrgUnit) => void;
};

/** Perusahaan yang lebih besar langsung tampil tanpa animasi pembuka. */
export const MAX_ANIMATED = 80;
