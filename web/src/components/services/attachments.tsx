import { Icon } from "@/components/ui/icon";
import type { Attachment } from "@/types/services";
import { fileSize } from "@/utils/format";

/** Lampiran karyawan atau HR. Diklik untuk membuka file aslinya. */
export function Attachments({
  files,
  className = "",
}: {
  files: Attachment[];
  className?: string;
}) {
  if (files.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {files.map((file, index) => (
        <li key={file.id} className="min-w-0">
          <a
            href={`/lampiran/${file.id}`}
            target="_blank"
            rel="noreferrer"
            className="block rounded-[20px] transition hover:brightness-95 active:scale-[0.96]"
          >
            {file.isPdf ? (
              <span className="flex h-16 items-center gap-3 rounded-[20px] bg-tint pr-4 pl-2.5 text-content">
                <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-danger-soft text-danger">
                  <Icon name="document" />
                </span>
                <span className="min-w-0">
                  <b className="block max-w-52 truncate text-[15px]">
                    {file.name ?? "Lampiran"}
                  </b>
                  <span className="block text-[13px] text-muted">
                    PDF {fileSize(file.size)}
                  </span>
                </span>
              </span>
            ) : (
              // Foto butuh sesi HR, jadi tidak lewat pengolah gambar Next.js.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/lampiran/${file.id}`}
                alt={`Foto lampiran ${index + 1}`}
                loading="lazy"
                className="size-32 rounded-[20px] bg-tint object-cover"
              />
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
