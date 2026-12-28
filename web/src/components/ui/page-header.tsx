import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";

export function PageHeader({
  title,
  description,
  backHref,
  children,
}: {
  title: string;
  description?: string;
  backHref?: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center gap-4">
      {backHref && (
        <Link
          href={backHref}
          aria-label="Kembali"
          className="grid size-12 place-items-center rounded-full bg-canvas transition hover:bg-tint"
        >
          <Icon name="back" />
        </Link>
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
