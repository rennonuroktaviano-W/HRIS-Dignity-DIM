import { apiBaseUrl } from "@/lib/config";
import type { ApiRequestOptions } from "@/types/api";
import { joinUrl } from "@/utils/join-url";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Pintu tunggal untuk permintaan JSON ke backend. */
export async function apiRequest<T>(
  path: string,
  { body, headers, ...options }: ApiRequestOptions = {},
): Promise<T> {
  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL belum diatur.");
  }

  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");
  if (body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const response = await fetch(joinUrl(apiBaseUrl, path), {
    ...options,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Permintaan API gagal dengan status ${response.status}.`,
    );
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
