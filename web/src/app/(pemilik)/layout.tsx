import { ownerLogoutAction } from "@/app/pemilik/masuk/actions";
import { AppShell, ShellBrand } from "@/components/layout/app-shell";
import { DignityMark } from "@/components/layout/dignity-mark";
import { LogoutButton } from "@/components/layout/logout-button";
import { NavLinks } from "@/components/layout/nav-links";
import { requireOwner } from "@/lib/server/owner/session";

export default function OwnerLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell
      isOwner
      brand={
        <ShellBrand
          logo={
            <span className="grid size-11 shrink-0 place-items-center rounded-[15px] bg-surface">
              <DignityMark className="size-8" />
            </span>
          }
          name="Dignity HRIS"
          caption="Panel pemilik"
        />
      }
      menu={
        <NavLinks
          isOnDeep
          items={[
            {
              href: "/pemilik/klien",
              label: "Perusahaan",
              short: "Perusahaan",
              icon: "building",
            },
            {
              href: "/pemilik/hr",
              label: "Akun HR",
              short: "Akun HR",
              icon: "users",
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
      <p className="truncate text-[13px] text-on-deep">Superadmin</p>
    </div>
  );
}
