import type { Metadata } from "next";
import { AnnouncementList } from "@/components/announcements/announcement-list";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { buttons, list } from "@/components/ui/styles";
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
      <section>
        {result.announcements.length > 0 ? (
          <AnnouncementList
            announcements={result.announcements}
            readers={result.readers}
          />
        ) : (
          <p className={list.empty}>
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
