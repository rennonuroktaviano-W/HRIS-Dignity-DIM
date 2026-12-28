import type { Metadata } from "next";
import { AnnouncementForm } from "@/components/announcements/announcement-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Tulis pengumuman" };

export default async function NewAnnouncementPage() {
  await requireHr();
  return (
    <>
      <PageHeader
        title="Tulis pengumuman"
        description="Tampil di aplikasi semua karyawan"
        backHref="/pengumuman"
      />
      <FreshOnReturn>
        <AnnouncementForm />
      </FreshOnReturn>
    </>
  );
}
