import "server-only";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { ActionResult } from "@/types/admin";
import { ApiError } from "../api";
import type { CurrentUser } from "../auth";
import { requireHr } from "./session";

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

/** Memeriksa HR, menjalankan perubahan, lalu menyegarkan semua halaman. */
export function runHrAction<T extends object>(
  action: (user: CurrentUser) => Promise<T | void>,
) {
  return runAction<T>(async () => {
    const result = await action(await requireHr());
    revalidatePath("/", "layout");
    return result;
  });
}
