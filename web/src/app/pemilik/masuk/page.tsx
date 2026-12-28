import type { Metadata } from "next";
import { PinScreen } from "@/components/login/pin-screen";

export const metadata: Metadata = { title: "Masuk pemilik" };

export default function OwnerLoginPage() {
  return <PinScreen />;
}
