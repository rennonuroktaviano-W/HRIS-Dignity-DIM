import type { ReactNode } from "react";
import { SectionTabs } from "@/components/company/section-tabs";
import { PageHeader } from "@/components/ui/page-header";

export function FacilityHeader({
  description,
  children,
}: {
  description: string;
  /** Tombol di kanan judul. */
  children?: ReactNode;
}) {
  return (
    <>
      <PageHeader title="Peminjaman Fasilitas" description={description}>
        {children}
      </PageHeader>
      <SectionTabs
        label="Bagian peminjaman"
        items={[
          { href: "/peminjaman", label: "Peminjaman" },
          { href: "/peminjaman/riwayat", label: "Riwayat" },
          { href: "/peminjaman/barang", label: "Barang" },
        ]}
      />
    </>
  );
}
