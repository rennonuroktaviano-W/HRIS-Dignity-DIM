import { SectionTabs } from "@/components/company/section-tabs";

export const ServiceTabs = () => (
  <SectionTabs
    label="Jenis layanan"
    items={[
      { href: "/layanan/tiket", label: "Tiket HR" },
      { href: "/layanan/medical", label: "Medical" },
      { href: "/layanan/slip-gaji", label: "Slip gaji" },
      { href: "/layanan/dokumen", label: "Dokumen" },
      { href: "/layanan/kunjungan", label: "Route plan" },
      { href: "/layanan/kinerja", label: "Kinerja" },
    ]}
  />
);
