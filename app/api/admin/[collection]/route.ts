import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminRequest } from "@/lib/admin/session";
import { getCollection, isCollectionName } from "@/lib/bundle/collections";

type RouteContext = { params: Promise<{ collection: string }> };

function errorResponse(error: unknown) {
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      { error: error.issues[0]?.message ?? "Check the form and try again" },
      { status: 400 },
    );
  }
  console.error("admin request failed", error);
  return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
}

export async function GET(_request: Request, { params }: RouteContext) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Sign in to continue" }, { status: 401 });
  }
  const { collection } = await params;
  if (!isCollectionName(collection)) {
    return NextResponse.json({ error: "Unknown list" }, { status: 404 });
  }
  try {
    return NextResponse.json({ items: await getCollection(collection).list() });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Sign in to continue" }, { status: 401 });
  }
  const { collection } = await params;
  if (!isCollectionName(collection)) {
    return NextResponse.json({ error: "Unknown list" }, { status: 404 });
  }
  const body: unknown = await request.json().catch(() => null);
  try {
    const item = await getCollection(collection).create(body);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
