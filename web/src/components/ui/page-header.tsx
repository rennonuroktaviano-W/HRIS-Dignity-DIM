import type { ReactNode } from "react";
import Link from "@/components/ui/link";
import { Icon } from "./icon";
import { PersonAvatar } from "./person-avatar";

export function PageHeader({
  title,
  description,
  backHref,
  person,
  children,
}: {
  title: string;
  description?: string;
  backHref?: string;
  /** Pemilik halaman ini, tampil dengan fotonya. */
  person?: { name: string; picture: string | null };
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center gap-4">
      {backHref && (
        <Link
          href={backHref}
          motion="close"
          aria-label="Kembali"
          className="grid size-12 place-items-center rounded-full bg-canvas transition hover:bg-tint"
        >
          <Icon name="back" />
        </Link>
      )}
      {person && (
        <PersonAvatar
          {...person}
          className="opened-picture size-15 rounded-[20px]"
        />
      )}
      <div className="min-w-0 flex-1 basis-44">
        <h1 className="font-display text-[28px] leading-9 font-bold tracking-tight wrap-break-word sm:text-[36px] sm:leading-11">
          {title}
        </h1>
        {description && <p className="text-[15px] text-muted">{description}</p>}
      </div>
      {children}
    </header>
  );
}
