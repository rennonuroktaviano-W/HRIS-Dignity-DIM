import { Icon, type IconName } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { heading, panel } from "@/components/ui/styles";
import type { pendingCounts } from "@/lib/server/admin/review";

type Pending = Awaited<ReturnType<typeof pendingCounts>>;

const ITEMS: { key: keyof Pending; icon: IconName; label: string; href: string }[] =
  [
    {
      key: "leave",
      icon: "calendar",
      label: "Pengajuan cuti dan izin",
      href: "/cuti?status=pending",
    },
    {
      key: "attendance",
      icon: "pin",
      label: "Absen luar kantor",
      href: "/absen",
    },
    {
      key: "ticket",
      icon: "ticket",
      label: "Tiket belum dibalas",
      href: "/layanan/tiket?status=open",
    },
    {
      key: "medical",
      icon: "medical",
      label: "Klaim medical",
      href: "/layanan/medical?status=pending",
    },
    {
      key: "facility",
      icon: "box",
      label: "Peminjaman barang",
      href: "/peminjaman?status=pending",
    },
    {
      key: "performance",
      icon: "chart",
      label: "Hasil kerja karyawan",
      href: "/layanan/kinerja",
    },
    {
      key: "resign",
      icon: "exit",
      label: "Pengajuan resign",
      href: "/karyawan/resign?status=pending",
    },
  ];

export function TodoList({ pending }: { pending: Pending }) {
  const items = ITEMS.filter(({ key }) => pending[key] > 0);
  return (
    <section className={`${panel} flex flex-col gap-3`}>
      <h2 className={heading}>Perlu kamu cek</h2>
      {items.length === 0 && (
        <div className="grid flex-1 place-content-center justify-items-center gap-3 py-8 text-center">
          <span className="grid size-16 place-items-center rounded-[22px] bg-highlight">
            <Icon name="check" size={32} />
          </span>
          <p className="font-bold">Semua sudah beres</p>
          <p className="max-w-60 text-[15px] text-muted">
            Pengajuan baru dari karyawan muncul di sini.
          </p>
        </div>
      )}
      <ul className="grid gap-2.5">
        {items.map(({ key, icon, label, href }) => (
          <li key={key}>
            <Link
              href={href}
              className="flex items-center gap-3.5 rounded-[22px] bg-surface p-3 pr-4 transition hover:bg-tint"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-[17px] bg-highlight-soft text-primary">
                <Icon name={icon} size={24} />
              </span>
              <b className="min-w-0 flex-1 text-[15px]">{label}</b>
              <span className="font-display text-[26px] font-bold">
                {pending[key]}
              </span>
              <span className="-rotate-90 text-muted">
                <Icon name="chevron" size={20} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
