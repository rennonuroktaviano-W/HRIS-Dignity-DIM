import "server-only";
import { connection } from "next/server";
import { MAX_PASSWORD_LENGTH } from "./password.mjs";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Kesalahan pada data yang dikirim pengguna. */
export const invalid = (message: string, code = "invalid") =>
  new ApiError(422, code, message);

type Handler<C> = (request: Request, context: C) => Promise<unknown>;

/** Mengubah hasil handler menjadi JSON dan kesalahan menjadi pesan yang aman. */
export function handle<C = unknown>(handler: Handler<C>) {
  return async (request: Request, context: C): Promise<Response> => {
    // Jawaban API selalu dibuat saat diminta, tidak saat build.
    await connection();
    const headers = { "Cache-Control": "no-store" };
    try {
      const result = await handler(request, context);
      // Misalnya foto, yang sudah berupa jawaban jadi.
      if (result instanceof Response) return result;
      return result === undefined
        ? new Response(null, { status: 204, headers })
        : Response.json(result, { headers });
    } catch (error) {
      if (error instanceof ApiError) {
        return Response.json(
          { error: { code: error.code, message: error.message } },
          { status: error.status, headers },
        );
      }
      console.error("Kesalahan API", request.method, error);
      return Response.json(
        { error: { code: "server", message: "Server sedang bermasalah." } },
        { status: 500, headers },
      );
    }
  };
}

export async function readJson(
  request: Request,
): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    if (body && typeof body === "object" && !Array.isArray(body)) {
      return body as Record<string, unknown>;
    }
  } catch {}
  throw new ApiError(400, "bad_request", "Data yang dikirim tidak terbaca.");
}

export async function readForm(
  request: Request,
  maxMegabytes = 6,
): Promise<FormData> {
  const maxBytes = maxMegabytes * 1024 * 1024;
  if (Number(request.headers.get("content-length")) > maxBytes) {
    throw new ApiError(413, "too_large", "File terlalu besar.");
  }
  try {
    return await request.formData();
  } catch {
    throw new ApiError(400, "bad_request", "Data yang dikirim tidak terbaca.");
  }
}

export function text(value: unknown, message: string, max: number): string {
  const clean = typeof value === "string" ? value.trim() : "";
  if (!clean) throw invalid(message);
  if (clean.length > max) throw invalid(`Isian paling panjang ${max} huruf.`);
  return clean;
}

/** Password apa adanya, tanpa membuang spasi. */
export function readPassword(value: unknown, message = "Isi password"): string {
  if (typeof value !== "string" || !value) throw invalid(message);
  if (value.length > MAX_PASSWORD_LENGTH) {
    throw invalid("Password terlalu panjang");
  }
  return value;
}

export function number(
  value: unknown,
  message: string,
  min: number,
  max: number,
): number {
  const result =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : NaN;
  if (!Number.isFinite(result) || result < min || result > max) {
    throw invalid(message);
  }
  return result;
}

export function choice<T extends string>(
  value: unknown,
  options: readonly T[],
  message: string,
): T {
  if (!options.includes(value as T)) throw invalid(message);
  return value as T;
}
