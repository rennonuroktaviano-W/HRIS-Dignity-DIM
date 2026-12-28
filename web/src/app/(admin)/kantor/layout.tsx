import { SectionTabs } from "@/components/company/section-tabs";
import { PageHeader } from "@/components/ui/page-header";

export default function OfficeLayout({ children }: LayoutProps<"/kantor">) {
  return (
    <>
      <PageHeader
        title="Kantor"
        description="Data perusahaan, titik absen, dan jadwal kerja"
      />
      <SectionTabs
        label="Bagian kantor"
        items={[
          { href: "/kantor", label: "Profil perusahaan" },
          { href: "/kantor/peraturan", label: "Peraturan" },
          { href: "/kantor/titik", label: "Titik absen" },
          { href: "/kantor/jadwal", label: "Jam kerja dan libur" },
        ]}
      />
      {children}
    </>
  );
}
