import type { Metadata } from "next";
import { MenuCards } from "@/components/ui/menu-cards";
import { PageHeader } from "@/components/ui/page-header";
import { pendingCounts } from "@/lib/server/admin/review";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Layanan HR" };

export default async function ServicesPage() {
  const pending = await pendingCounts(await requireHr());
  return (
    <>
      <PageHeader
        title="Layanan HR"
        description="Kebutuhan karyawan yang dikirim dari aplikasi"
      />
      <MenuCards
        label="Layanan HR"
        items={[
          {
            href: "/layanan/tiket",
            icon: "ticket",
            title: "Tiket HR",
            text: "Jawab pertanyaan dan keluhan",
            waiting: pending.ticket,
          },
          {
            href: "/layanan/medical",
            icon: "medical",
            title: "Medical",
            text: "Periksa klaim biaya berobat",
            waiting: pending.medical,
          },
          {
            href: "/layanan/slip-gaji",
            icon: "wallet",
            title: "Pay slip",
            text: "Unggah slip gaji tiap bulan",
          },
          {
            href: "/layanan/dokumen",
            icon: "document",
            title: "Dokumen",
            text: "Lihat CV, KTP, dan dokumen lain",
          },
          {
            href: "/layanan/kunjungan",
            icon: "route",
            title: "Route plan",
            text: "Lihat kunjungan ke nasabah",
          },
          {
            href: "/layanan/kinerja",
            icon: "chart",
            title: "Kinerja",
            text: "Atur target dan pencapaian",
          },
        ]}
      />
    </>
  );
}
