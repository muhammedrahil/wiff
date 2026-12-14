/** Image handling for bundle items. Files go to ImageKit; only their URLs are stored. */

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const UPLOAD_FOLDER = "/whiff/bundle";
const UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload";

function allowedHosts() {
  const hosts = ["ik.imagekit.io"];
  const endpoint = process.env.IMAGEKIT_URL_ENDPOINT;
  if (endpoint) {
    try {
      hosts.push(new URL(endpoint).hostname);
    } catch {
      // A malformed endpoint leaves only the default host allowed.
    }
  }
  return hosts;
}

/** Only https URLs on the ImageKit account may be saved as item images. */
export function isAllowedImageUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && allowedHosts().includes(url.hostname);
  } catch {
    return false;
  }
}

export async function uploadBundleImage(file: File): Promise<string> {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) throw new Error("Image storage is not configured");

  const body = new FormData();
  body.append("file", file);
  body.append("fileName", file.name.replace(/[^\w.-]+/g, "-").slice(0, 80) || "image");
  body.append("folder", UPLOAD_FOLDER);
  body.append("useUniqueFileName", "true");

  const response = await fetch(UPLOAD_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`,
    },
    body,
  });
  if (!response.ok) throw new Error(`Image upload failed (${response.status})`);

  const json = (await response.json()) as { url?: unknown };
  if (typeof json.url !== "string" || !isAllowedImageUrl(json.url)) {
    throw new Error("Image upload returned an unexpected address");
  }
  return json.url;
}
