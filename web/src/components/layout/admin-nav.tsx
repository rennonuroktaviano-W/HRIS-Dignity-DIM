import type { pendingCounts } from "@/lib/server/admin/review";
import { NavLinks } from "./nav-links";

export function AdminNav({
  pending,
}: {
  pending: Awaited<ReturnType<typeof pendingCounts>>;
}) {
  return (
    <NavLinks
      items={[
        { href: "/beranda", label: "Beranda", short: "Beranda", icon: "home" },
        {
          href: "/karyawan",
          label: "Karyawan",
          short: "Karyawan",
          icon: "users",
          waiting: pending.resign,
        },
        {
          href: "/struktur",
          label: "Struktur",
          short: "Struktur",
          icon: "tree",
        },
        {
          href: "/absen",
          label: "Absen",
          short: "Absen",
          icon: "clock",
          waiting: pending.attendance,
        },
        {
          href: "/cuti",
          label: "Cuti dan izin",
          short: "Cuti",
          icon: "calendar",
          waiting: pending.leave,
        },
        {
          href: "/layanan",
          label: "Layanan",
          short: "Layanan",
          icon: "ticket",
          waiting: pending.ticket + pending.medical + pending.performance,
        },
        {
          href: "/pengumuman",
          label: "Pengumuman",
          short: "Info",
          icon: "megaphone",
        },
        { href: "/kantor", label: "Kantor", short: "Kantor", icon: "building" },
      ]}
    />
  );
}
