import type { Metadata } from "next";
import { PinForm } from "@/components/clients/pin-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { requireOwner } from "@/lib/server/owner/session";

export const metadata: Metadata = { title: "Ubah PIN" };

export default async function PinPage() {
  await requireOwner();
  return (
    <>
      <PageHeader
        title="Ubah PIN"
        description="Komputer lain harus masuk lagi dengan PIN baru"
      />
      <FreshOnReturn>
        <PinForm />
      </FreshOnReturn>
    </>
  );
}
