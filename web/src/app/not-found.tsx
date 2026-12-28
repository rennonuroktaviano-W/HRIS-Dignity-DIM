import Link from "@/components/ui/link";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-content-center gap-4 p-6">
      <h1 className="text-3xl font-semibold">Halaman tidak ditemukan</h1>
      <Link href="/" className="font-medium text-primary underline">
        Kembali ke dashboard
      </Link>
    </main>
  );
}
