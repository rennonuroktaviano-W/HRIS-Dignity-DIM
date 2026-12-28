import Link from "next/link";

export default function NotFound() {
  return (
    <section>
      <h1 className="text-3xl font-semibold">Halaman tidak ditemukan</h1>
      <Link href="/" className="mt-4 inline-block underline">
        Kembali ke beranda
      </Link>
    </section>
  );
}
