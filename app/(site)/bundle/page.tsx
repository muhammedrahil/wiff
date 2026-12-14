import type { Metadata } from "next";
import BundlePage from "@/components/storefront/whiff/BundlePage";
import { getBundleContent } from "@/lib/bundle/collections";

export const metadata: Metadata = {
  title: "Choose Your Bundle",
  description:
    "Pick a vibe, choose how many to buy and save on custom air fresheners. Our best sellers, ready to hang.",
  alternates: { canonical: "/bundle" },
};

/** Read from the database on every request, so admin edits show up straight away. */
export const dynamic = "force-dynamic";

export default async function BundleRoute() {
  const { vibes, packs, bestSellers } = await getBundleContent();
  return <BundlePage vibes={vibes} packs={packs} bestSellers={bestSellers} />;
}
