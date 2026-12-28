import type { Metadata } from "next";
import { LoginScreen } from "@/components/login/login-screen";
import { loginAction } from "./actions";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <LoginScreen
      title="Masuk admin"
      description="Untuk HR perusahaan"
      help="Lupa password? Hubungi HR lain atau tim Dignity"
      homePath="/"
      action={loginAction}
    />
  );
}
