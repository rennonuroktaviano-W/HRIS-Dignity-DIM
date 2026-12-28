"use client";

import { logoutAction } from "@/app/login/actions";
import { Icon } from "@/components/ui/icon";
import { useServerAction } from "@/hooks/use-server-action";

export function LogoutButton() {
  const { run, isPending } = useServerAction(logoutAction, () => {
    // Muat ulang penuh, supaya data perusahaan tidak tersisa di browser.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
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
