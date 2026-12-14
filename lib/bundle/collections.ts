import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { bundleBestSellers, bundlePacks, bundleVibes } from "@/lib/db/schema";
import { isAllowedImageUrl } from "./images";

/** Shared rules for the three bundle lists edited in the admin panel. */

const name = (max: number) =>
  z.string().trim().min(1, "Name is required").max(max, `Keep names under ${max} characters`);
const sortOrder = z.coerce.number().int().min(0).max(9999);
const imageUrl = z
  .string()
  .trim()
  .refine(isAllowedImageUrl, "Upload an image first so it is stored on the image host");

const vibeInput = z.object({ name: name(60), imageUrl, sortOrder });
const packInput = z.object({
  name: name(40),
  savePercent: z.coerce
    .number({ message: "Save % must be a number" })
    .int("Save % must be a whole number")
    .min(0, "Save % must be between 0 and 100")
    .max(100, "Save % must be between 0 and 100"),
  sortOrder,
});
const bestSellerInput = z.object({ name: name(60), imageUrl, sortOrder });

export type CollectionName = "vibes" | "packs" | "best-sellers";

export const COLLECTION_NAMES: CollectionName[] = ["vibes", "packs", "best-sellers"];

export function isCollectionName(value: string): value is CollectionName {
  return (COLLECTION_NAMES as string[]).includes(value);
}

/** Each collection parses its own input, so the routes stay generic. */
type Collection = {
  list: () => Promise<unknown[]>;
  create: (body: unknown) => Promise<unknown>;
  update: (id: string, body: unknown) => Promise<unknown | null>;
  remove: (id: string) => Promise<boolean>;
};

function vibes(): Collection {
  const db = getDb();
  return {
    list: () =>
      db.select().from(bundleVibes).orderBy(asc(bundleVibes.sortOrder), asc(bundleVibes.createdAt)),
    create: async (body) => {
      const [row] = await db.insert(bundleVibes).values(vibeInput.parse(body)).returning();
      return row;
    },
    update: async (id, body) => {
      const values = vibeInput.partial().parse(body);
      const [row] = await db
        .update(bundleVibes)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(bundleVibes.id, id))
        .returning();
      return row ?? null;
    },
    remove: async (id) =>
      (await db.delete(bundleVibes).where(eq(bundleVibes.id, id)).returning({ id: bundleVibes.id }))
        .length > 0,
  };
}

function packs(): Collection {
  const db = getDb();
  return {
    list: () =>
      db.select().from(bundlePacks).orderBy(asc(bundlePacks.sortOrder), asc(bundlePacks.createdAt)),
    create: async (body) => {
      const [row] = await db.insert(bundlePacks).values(packInput.parse(body)).returning();
      return row;
    },
    update: async (id, body) => {
      const values = packInput.partial().parse(body);
      const [row] = await db
        .update(bundlePacks)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(bundlePacks.id, id))
        .returning();
      return row ?? null;
    },
    remove: async (id) =>
      (await db.delete(bundlePacks).where(eq(bundlePacks.id, id)).returning({ id: bundlePacks.id }))
        .length > 0,
  };
}

function bestSellers(): Collection {
  const db = getDb();
  return {
    list: () =>
      db
        .select()
        .from(bundleBestSellers)
        .orderBy(asc(bundleBestSellers.sortOrder), asc(bundleBestSellers.createdAt)),
    create: async (body) => {
      const [row] = await db
        .insert(bundleBestSellers)
        .values(bestSellerInput.parse(body))
        .returning();
      return row;
    },
    update: async (id, body) => {
      const values = bestSellerInput.partial().parse(body);
      const [row] = await db
        .update(bundleBestSellers)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(bundleBestSellers.id, id))
        .returning();
      return row ?? null;
    },
    remove: async (id) =>
      (
        await db
          .delete(bundleBestSellers)
          .where(eq(bundleBestSellers.id, id))
          .returning({ id: bundleBestSellers.id })
      ).length > 0,
  };
}

export function getCollection(collection: CollectionName): Collection {
  switch (collection) {
    case "vibes":
      return vibes();
    case "packs":
      return packs();
    case "best-sellers":
      return bestSellers();
  }
}

/** Everything the bundle page shows, in display order. */
export async function getBundleContent() {
  const [vibeRows, packRows, bestSellerRows] = await Promise.all([
    vibes().list(),
    packs().list(),
    bestSellers().list(),
  ]);
  return {
    vibes: vibeRows as VibeRow[],
    packs: packRows as PackRow[],
    bestSellers: bestSellerRows as ItemRow[],
  };
}

export type VibeRow = { id: string; name: string; imageUrl: string; sortOrder: number };
export type ItemRow = VibeRow;
export type PackRow = { id: string; name: string; savePercent: number; sortOrder: number };
