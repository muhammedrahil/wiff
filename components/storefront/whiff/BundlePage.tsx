"use client";
/* eslint-disable @next/next/no-img-element -- item images come from the ImageKit account and are shown at their natural size */

import Image from "next/image";
import { Anton } from "next/font/google";
import { useState } from "react";
import heroStickers from "@/assets/bundle/hero-stickers.webp";
import type { ItemRow, PackRow, VibeRow } from "@/lib/bundle/collections";
import styles from "./bundle.module.css";

/** Condensed display face for the hero title, as in the "Choose your bundle" design. */
const display = Anton({ weight: "400", subsets: ["latin"], display: "swap" });

type Props = {
  vibes: VibeRow[];
  packs: PackRow[];
  bestSellers: ItemRow[];
};

/** "Choose Your Bundle" page: hero, vibe tiles, pack options and best sellers, all set in /admin. */
export default function BundlePage({ vibes, packs, bestSellers }: Props) {
  const [vibeId, setVibeId] = useState<string | null>(null);
  const [packId, setPackId] = useState<string | null>(packs[0]?.id ?? null);

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="bundle-hero-title">
        <svg
          className={styles.swoosh}
          viewBox="0 0 1000 340"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M250 196 C 380 150, 520 128, 650 170 S 860 290, 1000 300 L 1000 336 C 860 326, 740 262, 640 214 S 400 176, 250 206 Z" />
        </svg>

        <div className={styles.heroInner}>
          <h1 id="bundle-hero-title" className={`${styles.heroTitle} ${display.className}`}>
            <span className={styles.heroSpark} aria-hidden="true" />
            <span className={styles.heroLine}>Custom</span>
            <span className={styles.heroLine}>Air Freshener</span>
          </h1>
          <div className={styles.heroArt}>
            <Image
              src={heroStickers}
              alt="Custom air freshener stickers: a sports car, an anime character, a dog, a baby and a cat"
              className={styles.heroImage}
              sizes="(min-width: 1024px) 640px, 92vw"
              preload
            />
          </div>
        </div>
      </section>

      <section className={styles.vibeSection} aria-labelledby="bundle-vibe-title">
        <h2 id="bundle-vibe-title" className={styles.vibeTitle}>
          Choose Your Vibe
        </h2>
        {vibes.length > 0 ? (
          <div className={styles.vibeGrid} role="group" aria-labelledby="bundle-vibe-title">
            {vibes.map((vibe) => {
              const selected = vibe.id === vibeId;
              return (
                <button
                  key={vibe.id}
                  type="button"
                  aria-pressed={selected}
                  className={`${styles.vibeTile} ${selected ? styles.vibeTileActive : ""}`}
                  onClick={() => setVibeId(vibe.id)}
                >
                  <img src={vibe.imageUrl} alt="" className={styles.vibeImage} />
                  <span className={styles.vibeName}>{vibe.name}</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </section>

      {packs.length > 0 ? (
        <section className={styles.packSection} aria-labelledby="bundle-pack-title">
          <h2 id="bundle-pack-title" className={styles.sectionTitle}>
            Choose Your Pack
          </h2>
          <div className={styles.packGroup} role="radiogroup" aria-labelledby="bundle-pack-title">
            {packs.map((pack) => {
              const selected = pack.id === packId;
              return (
                <button
                  key={pack.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`${styles.packOption} ${selected ? styles.packOptionActive : ""}`}
                  onClick={() => setPackId(pack.id)}
                >
                  <span className={styles.packName}>{pack.name}</span>
                  <span className={styles.packSave}>Save {pack.savePercent}%</span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {bestSellers.length > 0 ? (
        <section className={styles.bestSection} aria-labelledby="bundle-best-title">
          <h2 id="bundle-best-title" className={styles.bestTitle}>
            Our Best Sellers
          </h2>
          <ul className={styles.bestGrid}>
            {bestSellers.map((item) => (
              <li key={item.id} className={styles.bestItem}>
                <div className={styles.bestCard}>
                  <img src={item.imageUrl} alt="" className={styles.bestImage} />
                </div>
                <span className={styles.bestName}>{item.name}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
