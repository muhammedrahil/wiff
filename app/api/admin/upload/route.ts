import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin/session";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, uploadBundleImage } from "@/lib/bundle/images";

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Sign in to continue" }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image to upload" }, { status: 400 });
  }
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return NextResponse.json({ error: "Use a JPG, PNG or WebP image" }, { status: 400 });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Images must be 5 MB or smaller" }, { status: 400 });
  }

  try {
    const url = await uploadBundleImage(file);
    return NextResponse.json({ url });
  } catch (error) {
    console.error("bundle image upload failed", error);
    return NextResponse.json({ error: "Image upload failed. Try again." }, { status: 502 });
  }
}
