import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import logoWhite from "@/assets/landing/whiff-logo-white.webp";
import { CUSTOMIZE_COPY } from "./content";
import styles from "./customize.module.css";

/**
 * The blue brand bar from the customize design. It replaces the store navbar on /customize.
 * The back link goes to the landing page, so it works on a direct visit with no history.
 */
export default function CustomizeHeader() {
  return (
    <header className={styles.brandBar}>
      <Link href="/" className={styles.backLink}>
        <ArrowLeft aria-hidden="true" size={20} />
        <span>{CUSTOMIZE_COPY.backLabel}</span>
      </Link>
      <Link href="/" aria-label="Whiff home">
        <Image src={logoWhite} alt="Whiff" className={styles.brandLogo} />
      </Link>
    </header>
  );
}
