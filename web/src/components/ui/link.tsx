"use client";

import NextLink, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";
import { rememberOrigin } from "@/utils/page-origin";

type Motion = "open" | "close" | "none";

/**
 * Tautan yang membuka halaman dari tempatnya diklik. `close` menutup halaman
 * kembali ke asalnya, `none` untuk saringan di halaman yang sama.
 */
export default function Link({
  motion = "open",
  children,
  onClick,
  ...props
}: ComponentProps<typeof NextLink> & { motion?: Motion }) {
  return (
    <NextLink
      {...props}
      transitionTypes={motion === "none" ? undefined : [motion]}
      onClick={(event) => {
        if (motion !== "none") {
          rememberOrigin(event.currentTarget, motion === "close");
        }
        onClick?.(event);
      }}
    >
      {children}
      <Pending />
    </NextLink>
  );
}

/** Garis berjalan di atas layar selama halaman berikutnya disiapkan. */
function Pending() {
  const { pending } = useLinkStatus();
  return pending ? (
    <span
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-1 origin-left animate-pending bg-primary"
    />
  ) : null;
}
