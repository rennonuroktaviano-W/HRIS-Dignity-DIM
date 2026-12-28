import Link from "next/link";
import type { ReactNode } from "react";
import { OfflineNotice } from "@/components/layout/offline-notice";
import { siteConfig } from "@/lib/config";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <OfflineNotice />
      <header className="border-b border-foreground/15">
        <div className="mx-auto w-full max-w-5xl px-4 py-4 sm:px-6">
          <Link href="/" className="font-semibold">
            {siteConfig.name}
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 sm:py-20">
        {children}
      </main>
    </>
  );
}
