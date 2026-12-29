import type { IconName } from "@/components/ui/icon";

/** Layanan untuk karyawan yang diurus HR, urut seperti di menu. */
export const SERVICES = [
  {
    key: "ticket",
    href: "/layanan/tiket",
    label: "Tiket HR",
    icon: "ticket",
    about: "Pertanyaan dan keluhan karyawan",
  },
  {
    key: "medical",
    href: "/layanan/medical",
    label: "Medical",
    icon: "medical",
    about: "Klaim biaya berobat",
  },
  {
    key: "payslip",
    href: "/layanan/payroll",
    label: "Payroll",
    icon: "wallet",
    about: "Hitung gaji dan terbitkan slipnya",
  },
  {
    key: "document",
    href: "/layanan/dokumen",
    label: "Dokumen",
    icon: "document",
    about: "KTP, CV, dan berkas penting lain",
  },
  {
    key: "plan",
    href: "/layanan/plan-route",
    label: "Plan route",
    icon: "route",
    about: "Rencana kunjungan karyawan",
  },
  {
    key: "performance",
    href: "/layanan/kinerja",
    label: "Kinerja",
    icon: "chart",
    about: "Target dan hasil kerja",
  },
] as const satisfies {
  key: string;
  href: string;
  label: string;
  icon: IconName;
  about: string;
}[];

export type ServiceKey = (typeof SERVICES)[number]["key"];
