import Image from "next/image";
import Link from "next/link";
import whiffLogo from "@/assets/landing/whiff-logo-white.webp";
import { WHIFF_BRANDING } from "@/lib/branding/whiff";
import { SITE_NAVIGATION } from "@/components/storefront/whiff/content";

/** Site footer in the Whiff landing style: hero blue, white logo, mint group titles. */
export default function Footer() {
  return (
    <footer className="bg-[#393be7] text-white/80">
      <div className="mx-auto max-w-[1920px] px-[max(1.25rem,calc(min(100vw,1920px)*135/1920))] py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="min-w-0">
            <Link href="/" aria-label="Whiff home" className="inline-block">
              <Image src={whiffLogo} alt="Whiff" className="h-12 w-auto" sizes="100px" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6">{WHIFF_BRANDING.tagline}</p>
          </div>
          <div>
            <h3 className="mb-4 font-semibold text-[#c5ffbc]">Explore</h3>
            <div className="space-y-2.5 text-sm">
              {SITE_NAVIGATION.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-white/15 pt-8 text-center text-sm text-white/70">
          &copy; {new Date().getFullYear()} {WHIFF_BRANDING.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
