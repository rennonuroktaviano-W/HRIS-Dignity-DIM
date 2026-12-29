import type { Metadata } from "next";
import { LoginScreen } from "@/components/login/login-screen";
import { appVersion } from "@/lib/version";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return <LoginScreen version={appVersion} />;
}
