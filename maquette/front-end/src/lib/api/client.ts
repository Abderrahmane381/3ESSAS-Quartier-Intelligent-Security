/** Minimal fetch wrapper for the 3ESSAS API (session cookie based). */

const RAW_BASE_URL = import.meta.env["VITE_API_URL"] as string | undefined;
// Treat an empty injected value as "not configured" so a mis-built bundle falls
// back to the local API instead of firing requests at the site root ("/").
const BASE_URL =
  RAW_BASE_URL && RAW_BASE_URL.trim() !== "" ? RAW_BASE_URL : "http://localhost:8000/api";

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details: Record<string, unknown>;

  constructor(code: string, message: string, status: number, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

type Options = Omit<RequestInit, "body"> & { json?: unknown };

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const { json, headers, ...rest } = options;
  const init: RequestInit = { credentials: "include", ...rest };
  if (json !== undefined) {
    init.body = JSON.stringify(json);
    init.headers = { "content-type": "application/json", ...(headers ?? {}) };
  } else if (headers !== undefined) {
    init.headers = headers;
  }

  const response = await fetch(`${BASE_URL}${path}`, init);

  if (response.status === 204) return undefined as T;

  const payload = (await response.json().catch(() => null)) as
    | { code?: string; message?: string; details?: Record<string, unknown> }
    | null;

  if (!response.ok) {
    throw new ApiError(
      payload?.code ?? "HTTP_ERROR",
      payload?.message ?? `Erreur ${response.status}`,
      response.status,
      payload?.details ?? {},
    );
  }
  return payload as T;
}

export const API_URL = BASE_URL;
