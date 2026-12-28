import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnnouncementForm } from "@/components/announcements/announcement-form";
import { DeleteAnnouncementButton } from "@/components/announcements/delete-announcement-button";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { findAnnouncement } from "@/lib/server/admin/announcements";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Ubah pengumuman" };

export default async function EditAnnouncementPage({
  params,
}: PageProps<"/pengumuman/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const announcement = id && (await findAnnouncement(user, id));
  if (!announcement) notFound();

  return (
    <FreshOnReturn>
      <PageHeader title="Ubah pengumuman" backHref="/pengumuman">
        <DeleteAnnouncementButton
          id={announcement.id}
          title={announcement.title}
        />
      </PageHeader>
      <AnnouncementForm announcement={announcement} />
    </FreshOnReturn>
  );
}
