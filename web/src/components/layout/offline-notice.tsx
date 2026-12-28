"use client";

import { useOnlineStatus } from "@/hooks/use-online-status";

export function OfflineNotice() {
  if (useOnlineStatus()) return null;

  return (
    <p role="status" className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">
      Koneksi internet terputus.
    </p>
  );
}
