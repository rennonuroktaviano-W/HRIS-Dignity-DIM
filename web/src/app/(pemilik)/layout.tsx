import { ownerLogoutAction } from "@/app/pemilik/masuk/actions";
import { AppShell } from "@/components/layout/app-shell";
import { LogoutButton } from "@/components/layout/logout-button";
import { NavLinks } from "@/components/layout/nav-links";
import { requireOwner } from "@/lib/server/owner/session";

export default function OwnerLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell
      menu={
        <NavLinks
          items={[
            {
              href: "/pemilik/klien",
              label: "Perusahaan",
              short: "Perusahaan",
              icon: "briefcase",
            },
            {
              href: "/pemilik/hr",
              label: "Akun HR",
              short: "Akun HR",
              icon: "user",
            },
            {
              href: "/pemilik/pin",
              label: "Ubah PIN",
              short: "PIN",
              icon: "lock",
            },
          ]}
        />
      }
      account={<Account />}
      logout={
        <LogoutButton action={ownerLogoutAction} loginPath="/pemilik/masuk" />
      }
    >
      {children}
    </AppShell>
  );
}

async function Account() {
  const owner = await requireOwner();
  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-bold">{owner.name}</p>
      <p className="truncate text-[13px] text-[#c6d4ef]">Superadmin</p>
    </div>
  );
}
