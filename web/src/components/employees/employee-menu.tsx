import { MenuCards } from "@/components/ui/menu-cards";

/** Pilihan untuk memperbarui data karyawan. */
export function EmployeeMenu({ pendingResign }: { pendingResign: number }) {
  return (
    <MenuCards
      label="Kelola karyawan"
      items={[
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
      ]}
    />
  );
}
