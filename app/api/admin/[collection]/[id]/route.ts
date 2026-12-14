import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminRequest } from "@/lib/admin/session";
import { getCollection, isCollectionName } from "@/lib/bundle/collections";

type RouteContext = { params: Promise<{ collection: string; id: string }> };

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

async function resolve({ params }: RouteContext) {
  const { collection, id } = await params;
  if (!isCollectionName(collection) || !z.uuid().safeParse(id).success) return null;
  return { collection, id };
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Sign in to continue" }, { status: 401 });
  }
  const target = await resolve(context);
  if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body: unknown = await request.json().catch(() => null);
  try {
    const item = await getCollection(target.collection).update(target.id, body);
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ item });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Sign in to continue" }, { status: 401 });
  }
  const target = await resolve(context);
  if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    const removed = await getCollection(target.collection).remove(target.id);
    if (!removed) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ removed: true });
  } catch (error) {
    return errorResponse(error);
  }
}
