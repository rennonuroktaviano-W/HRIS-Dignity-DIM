"use client";

import { useState } from "react";
import {
  deleteCommentAction,
  replyAction,
} from "@/app/(admin)/pengumuman/actions";
import { TextAreaField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { SaveBar } from "@/components/ui/save-bar";
import { panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { useServerAction } from "@/hooks/use-server-action";
import type { Announcement, AnnouncementComment } from "@/types/admin";
import { dateTime } from "@/utils/format";
import { PersonAvatar } from "@/components/ui/person-avatar";

/** Siapa yang menyukai dan isi komentarnya. HR bisa membalas dan menghapus. */
export function Interactions({
  announcement,
  likes,
  likers,
  total,
  comments,
}: {
  announcement: Announcement;
  likes: number;
  likers: string[];
  total: number;
  comments: AnnouncementComment[];
}) {
  const [body, setBody] = useState("");
  const [note, setNote] = useState("");
  const reply = useServerAction(replyAction, () => {
    setBody("");
    setNote("Komentar terkirim");
  });
  const hidden = likes - likers.length;
  return (
    <section className={`${panel} mt-5 grid gap-5`}>
      <div className="flex gap-3">
        <span className="text-danger">
          <Icon name="heart" />
        </span>
        <div className="min-w-0">
          <h2 className="font-bold">
            {likes} suka{!announcement.allowLikes && ", sekarang dimatikan"}
          </h2>
          {likers.length > 0 && (
            <p className="text-[15px] text-muted wrap-break-word">
              {likers.join(", ")}
              {hidden > 0 && `, dan ${hidden} lainnya`}
            </p>
          )}
        </div>
      </div>
      <div className="flex gap-3 border-t border-line pt-5">
        <Icon name="comment" />
        <h2 className="font-bold">
          {total} komentar{!announcement.allowComments && ", sekarang dimatikan"}
        </h2>
      </div>
      {announcement.allowComments && (
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setNote("");
            reply.run(announcement.id, body);
          }}
        >
          <TextAreaField
            label="Balas sebagai HR"
            name="reply"
            rows={2}
            maxLength={500}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
          />
          <SaveBar
            label="Kirim komentar"
            savedNote={note}
            isPending={reply.isPending}
            error={reply.error}
          />
        </form>
      )}
      <ul className="grid gap-2">
        {comments.map((comment) => (
          <CommentRow
            key={comment.id}
            announcementId={announcement.id}
            comment={comment}
          />
        ))}
      </ul>
      {total > comments.length && (
        <p className="text-sm text-muted">
          Menampilkan {comments.length} komentar terbaru.
        </p>
      )}
    </section>
  );
}

function CommentRow({
  announcementId,
  comment,
}: {
  announcementId: number;
  comment: AnnouncementComment;
}) {
  const [isAsking, setIsAsking] = useState(false);
  const { run, isPending, error } = useServerAction(deleteCommentAction);
  const linkStyle = "h-11 rounded-xl px-3 text-sm font-semibold";
  return (
    <li className="rounded-[20px] bg-field py-3 pr-2 pl-4">
      <div className="flex items-start gap-3">
        <PersonAvatar name={comment.name} picture={comment.picture} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-[15px]">
            <b className="wrap-break-word">{comment.name}</b>
            {comment.isHr && <Tag tone="brand">HR</Tag>}
          </p>
          <p className="text-[13px] text-muted">{dateTime(comment.sentAt)}</p>
        </div>
        {isAsking ? (
          <span className="flex">
            <button
              type="button"
              disabled={isPending}
              onClick={() => run(announcementId, comment.id)}
              className={`${linkStyle} text-danger hover:bg-danger-soft`}
            >
              {isPending ? "Menghapus..." : "Ya, hapus"}
            </button>
            <button
              type="button"
              onClick={() => setIsAsking(false)}
              className={`${linkStyle} hover:bg-tint`}
            >
              Batal
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setIsAsking(true)}
            aria-label={`Hapus komentar ${comment.name}`}
            className={`${linkStyle} text-danger hover:bg-danger-soft`}
          >
            Hapus
          </button>
        )}
      </div>
      <p className="mt-1 pr-2 text-[15px] leading-6 wrap-break-word whitespace-pre-line">
        {comment.body}
      </p>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
    </li>
  );
}
