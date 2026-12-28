import { SectionTabs } from "@/components/company/section-tabs";

export const LeaveTabs = () => (
  <SectionTabs
    label="Bagian cuti"
    items={[
      { href: "/cuti", label: "Pengajuan" },
      { href: "/cuti/jatah", label: "Jatah cuti" },
    ]}
  />
);
