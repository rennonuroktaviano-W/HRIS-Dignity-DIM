import type { Metadata } from "next";
import Link from "next/link";
import { AnnouncementList } from "@/components/announcements/announcement-list";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { buttons, panel } from "@/components/ui/styles";
import { listAnnouncements } from "@/lib/server/admin/announcements";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Pengumuman" };

export default async function AnnouncementsPage({
  searchParams,
}: PageProps<"/pengumuman">) {
  const user = await requireHr();
  const result = await listAnnouncements(
    user,
    Number((await searchParams).halaman),
  );

  return (
    <>
      <PageHeader
        title="Pengumuman"
        description="Tampil di aplikasi semua karyawan"
      >
        <Link href="/pengumuman/tulis" className={buttons.primary}>
          <Icon name="plus" size={20} />
          Tulis pengumuman
        </Link>
      </PageHeader>
      <section className={panel}>
        {result.announcements.length > 0 ? (
          <AnnouncementList
            announcements={result.announcements}
            readers={result.readers}
          />
        ) : (
          <p className="px-4 py-10 text-center text-muted">
            Belum ada pengumuman.
          </p>
        )}
        <Pagination
          page={result.page}
          pages={result.pages}
          summary={`Halaman ${result.page} dari ${result.pages}`}
          href={(page) => `/pengumuman?halaman=${page}`}
        />
      </section>
    </>
  );
}
