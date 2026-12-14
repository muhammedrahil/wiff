"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import whiffLogo from "@/assets/landing/whiff-logo-white.webp";
import { SITE_NAVIGATION } from "./content";

const iconButton = "relative rounded-lg p-2 text-white transition hover:bg-white/10";

/** Homepage header: the white Whiff logo on the hero blue, as in the landing design. */
export default function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-[#393be7] text-white">
      <div className="mx-auto max-w-[1920px] px-[max(1.25rem,calc(min(100vw,1920px)*135/1920))]">
        <div className="flex h-16 items-center justify-between gap-4 lg:h-24">
          <Link href="/" aria-label="Whiff home" className="shrink-0">
            <Image
              src={whiffLogo}
              alt="Whiff"
              preload
              className="h-9 w-auto lg:h-14"
              sizes="110px"
            />
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden items-center gap-6 md:flex">
              {SITE_NAVIGATION.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-[0.9375rem] font-medium text-white/85 transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <button
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className={`${iconButton} md:hidden`}
            >
              {menuOpen ? (
                <X className="h-5 w-5" strokeWidth={2} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={2} />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="space-y-1 rounded-2xl bg-surface p-2 text-ink shadow-lg md:hidden">
            {SITE_NAVIGATION.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2.5 hover:bg-muted-surface"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
        {menuOpen && <div className="h-3 md:hidden" />}
      </div>
    </nav>
  );
}
