import Link from "@/components/ui/link";
import { buttons, panel } from "@/components/ui/styles";

export default function OwnerNotFound() {
  return (
    <section className={`${panel} grid justify-items-start gap-4`}>
      <h1 className="text-2xl font-bold">Data tidak ditemukan</h1>
      <Link href="/pemilik/klien" className={buttons.primary}>
        Lihat perusahaan
      </Link>
    </section>
  );
}
