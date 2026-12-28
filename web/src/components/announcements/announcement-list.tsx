import Link from "next/link";
import { Tag, type Tone } from "@/components/ui/tag";
import type { Announcement, AnnouncementStatus } from "@/types/admin";
import { dateTime } from "@/utils/format";

const STATUS: Record<AnnouncementStatus, { label: string; tone: Tone }> = {
  published: { label: "Terbit", tone: "success" },
  scheduled: { label: "Terjadwal", tone: "brand" },
  draft: { label: "Draf", tone: "neutral" },
};

export function AnnouncementList({
  announcements,
  readers,
}: {
  announcements: (Announcement & {
    reads: number;
    likes: number;
    comments: number;
  })[];
  /** Jumlah karyawan yang bisa membaca. */
  readers: number;
}) {
  return (
    <ul>
      {announcements.map((item) => (
        <li key={item.id} className="group">
          <Link
            href={`/pengumuman/${item.id}`}
            className="grid gap-x-6 gap-y-2 rounded-2xl px-4 py-4 text-[15px] leading-[21px] transition group-odd:bg-row hover:bg-segment lg:grid-cols-[minmax(0,1fr)_230px_110px] lg:items-center"
          >
            <span className="min-w-0">
              <b className="block font-bold wrap-break-word">{item.title}</b>
              <span className="block text-muted wrap-break-word">
                {item.summary}
              </span>
            </span>
            <span>
              {item.publishedAt ? dateTime(item.publishedAt) : "Belum terbit"}
              {item.status === "published" && (
                <span className="block text-[13px] text-muted">
                  Dibaca {item.reads} dari {readers} karyawan
                </span>
              )}
              {item.likes + item.comments > 0 && (
                <span className="block text-[13px] text-muted">
                  {item.likes} suka, {item.comments} komentar
                </span>
              )}
            </span>
            <span>
              <Tag tone={STATUS[item.status].tone}>
                {STATUS[item.status].label}
              </Tag>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
