import { NavLinks } from "./nav-links";

export function AdminNav({
  pending,
}: {
  pending: { attendance: number; leave: number; resign: number };
}) {
  return (
    <NavLinks
      items={[
        {
          href: "/karyawan",
          label: "Karyawan",
          short: "Karyawan",
          icon: "user",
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
          label: "Cuti/izin",
          short: "Cuti/izin",
          icon: "calendar",
          waiting: pending.leave,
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
