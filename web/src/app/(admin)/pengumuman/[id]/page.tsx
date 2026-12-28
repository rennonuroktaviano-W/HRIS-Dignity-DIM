import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnnouncementForm } from "@/components/announcements/announcement-form";
import { DeleteAnnouncementButton } from "@/components/announcements/delete-announcement-button";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { Interactions } from "@/components/announcements/interactions";
import {
  announcementFiles,
  findAnnouncement,
  findInteractions,
} from "@/lib/server/admin/announcements";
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
  const [interactions, files] = await Promise.all([
    findInteractions(user, announcement.id),
    announcementFiles(announcement.id),
  ]);
  const hasInteractions =
    announcement.status === "published" &&
    (announcement.allowLikes ||
      announcement.allowComments ||
      interactions.likes + interactions.total > 0);

  return (
    <FreshOnReturn>
      <PageHeader title="Ubah pengumuman" backHref="/pengumuman">
        <DeleteAnnouncementButton
          id={announcement.id}
          title={announcement.title}
        />
      </PageHeader>
      <AnnouncementForm announcement={announcement} savedFiles={files} />
      {hasInteractions && (
        <Interactions announcement={announcement} {...interactions} />
      )}
    </FreshOnReturn>
  );
}
