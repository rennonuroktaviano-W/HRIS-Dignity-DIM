import "server-only";
import { unstable_rethrow } from "next/navigation";
import type { ActionResult } from "@/types/admin";
import { ApiError } from "../api";

/** Mengubah kesalahan server action menjadi pesan yang aman untuk layar. */
export async function runAction<T extends object>(
  action: () => Promise<T | void>,
): Promise<ActionResult<T>> {
  try {
    return { ok: true, ...((await action()) as T) };
  } catch (error) {
    // Redirect juga dikirim sebagai error oleh Next.js.
    unstable_rethrow(error);
    if (error instanceof ApiError) return { ok: false, error: error.message };
    console.error("Kesalahan server action", error);
    return { ok: false, error: "Server sedang bermasalah. Coba lagi, ya." };
  }
}
