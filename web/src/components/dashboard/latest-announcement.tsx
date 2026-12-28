import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import type { dashboard } from "@/lib/server/admin/dashboard";

type Latest = Awaited<ReturnType<typeof dashboard>>["announcement"];

export function LatestAnnouncement({ announcement }: { announcement: Latest }) {
  const frame =
    "flex flex-col justify-between gap-6 rounded-[28px] bg-highlight p-6 text-content";
  if (!announcement) {
    return (
      <section className={frame}>
        <div>
          <h2 className="font-display text-[26px] leading-8 font-bold">
            Belum ada pengumuman
          </h2>
          <p className="mt-2 text-[15px]">
            Tulis kabar pertama untuk semua karyawan.
          </p>
        </div>
        <Link href="/pengumuman/tulis" className="font-bold underline">
          Tulis pengumuman
        </Link>
      </section>
    );
  }
  const { id, title, summary, reads, likes, comments } = announcement;
  return (
    <Link
      href={`/pengumuman/${id}`}
      className={`${frame} transition hover:brightness-95`}
    >
      <span>
        <span className="block text-sm font-semibold">Pengumuman terakhir</span>
        <b className="mt-1 block font-display text-[26px] leading-8 wrap-break-word">
          {title}
        </b>
        <span className="mt-2 line-clamp-3 text-[15px] leading-6">
          {summary}
        </span>
      </span>
      <span className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-bold">
        <span className="flex items-center gap-1.5">
          <Icon name="eye" size={20} />
          {reads} dibaca
        </span>
        <span className="flex items-center gap-1.5">
          <Icon name="heart" size={20} />
          {likes} suka
        </span>
        <span className="flex items-center gap-1.5">
          <Icon name="comment" size={20} />
          {comments} komentar
        </span>
      </span>
    </Link>
  );
}
