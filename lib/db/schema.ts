import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/*
 * Bundle page configuration, edited from /admin. Table names are prefixed so
 * they cannot collide with the original Wiff store tables in the shared database.
 */

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

/** "Choose Your Vibe" categories: a name and an image. */
export const bundleVibes = pgTable("bundle_vibes", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  imageUrl: text("image_url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

/** "Choose Your Pack" options: a name (e.g. "Buy 5") and the save percentage. */
export const bundlePacks = pgTable("bundle_packs", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  savePercent: integer("save_percent").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

/** "Our Best Sellers" items: an image and a name. */
export const bundleBestSellers = pgTable("bundle_best_sellers", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  imageUrl: text("image_url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});
