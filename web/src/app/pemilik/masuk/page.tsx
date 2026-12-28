import type { Metadata } from "next";
import { LoginScreen } from "@/components/login/login-screen";
import { ownerLoginAction } from "./actions";

export const metadata: Metadata = { title: "Masuk pemilik" };

export default function OwnerLoginPage() {
  return (
    <LoginScreen
      title="Masuk pemilik"
      description="Khusus pemilik Dignity"
      help="HR perusahaan masuk lewat halaman admin"
      homePath="/pemilik/klien"
      isOwner
      action={ownerLoginAction}
    />
  );
}
