import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";

/** Pilihan untuk memperbarui data karyawan. */
export function EmployeeMenu({ pendingResign }: { pendingResign: number }) {
  const items: {
    href: string;
    icon: IconName;
    title: string;
    text: string;
    waiting?: number;
  }[] = [
    {
      href: "/karyawan/tambah",
      icon: "userPlus",
      title: "Tambah karyawan",
      text: "Daftarkan karyawan baru",
    },
    {
      href: "/karyawan?pilih=ubah",
      icon: "user",
      title: "Edit karyawan",
      text: "Ubah data karyawan",
    },
    {
      href: "/karyawan/resign",
      icon: "exit",
      title: "Resign",
      text: "Pengajuan dan karyawan resign",
      waiting: pendingResign,
    },
  ];
  return (
    <nav aria-label="Kelola karyawan" className="grid gap-3 md:grid-cols-3">
      {items.map(({ href, icon, title, text, waiting = 0 }) => (
        <Link
          key={href}
          href={href}
          className="flex items-center gap-3.5 rounded-[22px] bg-white p-4 transition hover:bg-pale active:scale-[0.98]"
        >
          <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-pale text-brand">
            <Icon name={icon} size={26} />
          </span>
          <span className="min-w-0 flex-1">
            <b className="block text-[17px] leading-6">{title}</b>
            <span className="block text-sm text-muted">{text}</span>
          </span>
          {waiting > 0 && (
            <span className="rounded-full bg-brand-orange px-2.5 text-sm leading-6 font-bold">
              {waiting}
              <span className="sr-only"> menunggu keputusan</span>
            </span>
          )}
          <span className="-rotate-90 text-muted">
            <Icon name="chevron" size={20} />
          </span>
        </Link>
      ))}
    </nav>
  );
}
