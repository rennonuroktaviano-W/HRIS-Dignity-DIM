"use client";

import { Icon } from "@/components/ui/icon";
import { useServerAction } from "@/hooks/use-server-action";
import type { ActionResult } from "@/types/admin";

export function LogoutButton({
  action,
  loginPath,
}: {
  action: () => Promise<ActionResult>;
  loginPath: string;
}) {
  const { run, isPending } = useServerAction(action, () => {
    // Muat ulang penuh, supaya data perusahaan tidak tersisa di browser.
    window.location.assign(loginPath);
  });
  return (
    <button
      type="button"
      aria-label="Keluar"
      title="Keluar"
      disabled={isPending}
      onClick={() => run()}
      className="grid size-11 shrink-0 place-items-center rounded-xl text-white transition hover:bg-white/10"
    >
      <Icon name="exit" size={20} />
    </button>
  );
}
