import type { pendingCounts } from "@/lib/server/admin/review";
import { SERVICES } from "@/utils/services";
import { NavLinks } from "./nav-links";

export function AdminNav({
  pending,
}: {
  pending: Awaited<ReturnType<typeof pendingCounts>>;
}) {
  return (
    <NavLinks
      items={[
        {
          href: "/dashboard",
          label: "Dashboard",
          short: "Dashboard",
          icon: "home",
        },
        {
          href: "/karyawan",
          label: "Data Karyawan",
          short: "Karyawan",
          icon: "users",
          waiting: pending.resign,
          roots: [
            {
              href: "/karyawan",
              label: "Karyawan",
              icon: "user",
              waiting: pending.resign,
            },
            { href: "/struktur", label: "Struktur Organisasi", icon: "tree" },
          ],
        },
        {
          href: "/absen",
          label: "Manajemen Waktu",
          short: "Waktu",
          icon: "clock",
          waiting: pending.attendance + pending.leave,
          roots: [
            {
              href: "/absen",
              label: "Absen",
              icon: "clock",
              waiting: pending.attendance,
            },
            {
              href: "/cuti",
              label: "Cuti dan Izin",
              icon: "calendar",
              waiting: pending.leave,
            },
          ],
        },
        {
          href: "/kantor",
          label: "Kantor",
          short: "Kantor",
          icon: "building",
          waiting: pending.facility,
          roots: [
            { href: "/kantor", label: "Konfigurasi Kantor", icon: "building" },
            {
              href: "/peminjaman",
              label: "Peminjaman Fasilitas",
              icon: "box",
              waiting: pending.facility,
            },
          ],
        },
        {
          href: "/layanan",
          label: "Layanan",
          short: "Layanan",
          icon: "grid",
          waiting: pending.ticket + pending.medical + pending.performance,
          roots: SERVICES.map(({ key, href, label, icon }) => ({
            href,
            label,
            icon,
            waiting: key in pending ? pending[key as keyof typeof pending] : 0,
          })),
        },
        {
          href: "/pengumuman",
          label: "Pengumuman",
          short: "Info",
          icon: "megaphone",
        },
      ]}
    />
  );
}
