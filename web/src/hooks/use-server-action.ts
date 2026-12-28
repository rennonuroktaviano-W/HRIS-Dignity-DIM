"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import type { ActionResult } from "@/types/admin";

/** Menjalankan server action, lalu menyimpan status tunggu dan pesannya. */
export function useServerAction<A extends unknown[], T extends object>(
  action: (...input: A) => Promise<ActionResult<T>>,
  onSuccess?: (result: T) => void,
) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function run(...input: A) {
    setError("");
    startTransition(async () => {
      try {
        const result = await action(...input);
        if (result.ok) onSuccess?.(result);
        else setError(result.error);
      } catch (reason) {
        // Sesi yang habis dikirim sebagai redirect ke halaman login.
        unstable_rethrow(reason);
        setError("Gagal terhubung ke server. Coba lagi, ya.");
      }
    });
  }

  return { run, isPending, error };
}
