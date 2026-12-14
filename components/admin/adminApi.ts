/** Small client helpers for the /api/admin routes. */

export class AdminError extends Error {}

async function readJson(response: Response) {
  return (await response.json().catch(() => ({}))) as { error?: string } & Record<string, unknown>;
}

export async function adminJson<T>(path: string, init?: { method?: string; body?: unknown }) {
  const response = await fetch(path, {
    method: init?.method ?? "GET",
    headers: init?.body === undefined ? undefined : { "Content-Type": "application/json" },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const data = await readJson(response);
  if (!response.ok) throw new AdminError(data.error ?? "Something went wrong. Try again.");
  return data as T;
}

export async function uploadAdminImage(file: File) {
  const form = new FormData();
  form.append("file", file);
  const response = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = await readJson(response);
  if (!response.ok || typeof data.url !== "string") {
    throw new AdminError(data.error ?? "Image upload failed. Try again.");
  }
  return data.url;
}
