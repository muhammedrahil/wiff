import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import {
  Flower2,
  Handshake,
  ImageIcon,
  Package,
  RefreshCw,
  Shapes,
  Timer,
  Truck,
} from "lucide-react";
import heroShapes from "@/assets/landing/hero-shapes.webp";
import heroCat from "@/assets/landing/hero-cat.webp";
import heroBadge from "@/assets/landing/hero-badge.webp";
import heroShadow from "@/assets/landing/hero-shadow.webp";
import stepUpload from "@/assets/landing/step-upload.webp";
import stepScent from "@/assets/landing/step-scent.webp";
import stepHang from "@/assets/landing/step-hang.webp";
import whyHand from "@/assets/landing/why-hand.webp";
import brandPackets from "@/assets/landing/brand-packets.webp";
import ReviewCard from "./ReviewCard";
import {
  COLLAGE_PHOTOS,
  CUSTOMER_PHOTOS,
  FEATURED_REVIEWS,
  HOW_IT_WORKS,
  LANDING_LINKS,
  REVIEW_COLUMNS,
  WHY_CHOOSE_US,
} from "./content";
import styles from "./landing.module.css";

function Highlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`${styles.highlight} ${className}`}>{children}</span>;
}

/**
 * Hero art, positioned as in the PDF. Boxes are left, top, width and height as
 * percentages of the art area (the background shapes, 834 × 733 design pixels).
 */
type HeroLayer = {
  className: "heroShapes" | "heroShadow" | "heroCat" | "heroBadge";
  image: StaticImageData;
  alt: string;
  box: [string, string, string, string];
  preload?: boolean;
};

const HERO_LAYERS: HeroLayer[] = [
  { className: "heroShapes", image: heroShapes, alt: "", box: ["0%", "0%", "100%", "100%"] },
  {
    className: "heroShadow",
    image: heroShadow,
    alt: "",
    box: ["19.75%", "56.9%", "83.4%", "56.7%"],
  },
  {
    className: "heroCat",
    image: heroCat,
    alt: "Hand holding a custom cat-shaped photo air freshener",
    box: ["16.79%", "8.96%", "73.23%", "74.86%"],
    preload: true,
  },
  {
    className: "heroBadge",
    image: heroBadge,
    alt: "Any photos can be customised",
    box: ["71.82%", "11.09%", "26.81%", "44.42%"],
  },
];

/** The art area is 834px wide at 1920, 44vw on desktop, up to 34rem when stacked. */
function heroLayerSizes(width: string) {
  const share = parseFloat(width) / 100;
  const px = (value: number) => `${Math.ceil(value * share)}px`;
  return `(min-width: 1920px) ${px(834)}, (min-width: 1024px) ${(44 * share).toFixed(1)}vw, ${px(544)}`;
}

function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="landing-hero-title">
      <div className={`${styles.frame} ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          <h1 id="landing-hero-title" className={styles.heroHeading}>
            Custom
            <br />
            Air Freshener
          </h1>
          <p className={styles.heroText}>
            Turn your favorite photos, logos, or moods into fresh air.
            <br />
            Custom air fresheners that smell as good as they look
          </p>
          <div className={styles.heroActions}>
            <Link
              href={LANDING_LINKS.customize}
              className={`${styles.button} ${styles.buttonPrimary}`}
            >
              Customize now
            </Link>
            <Link
              href={LANDING_LINKS.bundle}
              className={`${styles.button} ${styles.buttonOutline}`}
            >
              Choose Your Bundle
            </Link>
          </div>
        </div>

        <div className={styles.heroArt}>
          {HERO_LAYERS.map(({ image, alt, className, box, preload }) => (
            <div
              key={className}
              className={`${styles.heroLayer} ${styles[className]}`}
              style={{ left: box[0], top: box[1], width: box[2], height: box[3] }}
            >
              <Image
                src={image}
                alt={alt}
                sizes={heroLayerSizes(box[2])}
                preload={preload}
                loading={preload ? undefined : "eager"}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEP_ICONS = [stepUpload, stepScent, stepHang];

function HowItWorks() {
  return (
    <section className={styles.how} aria-labelledby="landing-how-title">
      <div className={`${styles.frame} ${styles.howInner}`}>
        <h2 id="landing-how-title" className={`${styles.title} ${styles.reveal}`}>
          How it <Highlight>works</Highlight>
        </h2>
        <ol className={styles.steps}>
          {HOW_IT_WORKS.map((text, index) => (
            <li key={text} className={`${styles.step} ${styles.reveal}`}>
              <div className={styles.stepHead}>
                Step<span className={styles.stepBadge}>{index + 1}</span>
              </div>
              <div className={styles.stepIcon}>
                <Image src={STEP_ICONS[index]} alt="" sizes="(min-width: 1024px) 17vw, 10rem" />
              </div>
              <p className={styles.stepText}>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const WHY_ICONS = [Shapes, Package, Flower2, Timer, ImageIcon, RefreshCw, Truck, Handshake];

function WhyChooseUs() {
  return (
    <section className={styles.why} aria-labelledby="landing-why-title">
      <div className={`${styles.frame} ${styles.whyInner}`}>
        <div className={`${styles.whyPhoto} ${styles.reveal}`}>
          <Image
            src={whyHand}
            alt="Hand holding a round 'you deserve the world' air freshener"
            sizes="(min-width: 1920px) 703px, (min-width: 1024px) 37vw, 30rem"
          />
        </div>
        <div className={`${styles.whyCard} ${styles.reveal}`}>
          <h2 id="landing-why-title" className={styles.title}>
            Why <Highlight>Choose Us?</Highlight>
          </h2>
          <ul className={styles.whyList}>
            {WHY_CHOOSE_US.map((text, index) => {
              const Icon = WHY_ICONS[index];
              return (
                <li key={text} className={styles.whyItem}>
                  <span className={styles.whyIcon}>
                    <Icon aria-hidden strokeWidth={2.25} />
                  </span>
                  {text}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Collage positions, in design pixels within its 613 × 618 box (slide 4). */
const COLLAGE = [
  { photo: COLLAGE_PHOTOS.desk, x: 0, y: 115, w: 183, h: 243 },
  { photo: COLLAGE_PHOTOS.jeep, x: 3, y: 380, w: 180, h: 238 },
  { photo: COLLAGE_PHOTOS.child, x: 206, y: 0, w: 194, h: 262 },
  { photo: COLLAGE_PHOTOS.couple, x: 203, y: 282, w: 200, h: 266 },
  { photo: COLLAGE_PHOTOS.car, x: 428, y: 99, w: 163, h: 216 },
  { photo: COLLAGE_PHOTOS.logo, x: 423, y: 337, w: 190, h: 253 },
];

function Testimonials() {
  return (
    <section className={styles.reviews} aria-labelledby="landing-reviews-title">
      <div className={`${styles.frame} ${styles.reviewsPanel}`}>
        <h2 id="landing-reviews-title" className={`${styles.title} ${styles.reveal}`}>
          People who’ve tried it,
          <br />
          <Highlight>loved it</Highlight>
        </h2>
        <div className={styles.reviewStack}>
          {FEATURED_REVIEWS.map((review) => (
            <ReviewCard key={review.name} review={review} className={styles.reveal} />
          ))}
        </div>
        <div className={styles.collage}>
          {COLLAGE.map(({ photo, x, y, w, h }) => (
            <div
              key={photo.alt}
              className={`${styles.collagePhoto} ${styles.reveal}`}
              style={{ "--x": x, "--y": y, "--w": w, "--h": h } as CSSProperties}
            >
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 11vw, 33vw" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BrandSection() {
  return (
    <section className={styles.brand} aria-labelledby="landing-brand-title">
      <div className={`${styles.frame} ${styles.brandPanel}`}>
        <h2 id="landing-brand-title" className={`${styles.brandTitle} ${styles.reveal}`}>
          Let Your <Highlight className={styles.brandHighlight}>brand</Highlight> Travel Further
        </h2>
        <div className={`${styles.brandCopy} ${styles.reveal}`}>
          <p className={styles.brandLead}>
            Custom-branded air fresheners that take your logo beyond the product, making it travel
            through businesses, events, campaigns, and corporate gifting
          </p>
          <p className={styles.brandNote}>
            <strong>Whiff On It</strong> helps your brand stay remembered wherever it goes
          </p>
          <div className={styles.stats}>
            <div>
              <p className={styles.statValue}>800+</p>
              <p className={styles.statLabel}>Custom-designed</p>
            </div>
            <div>
              <p className={styles.statValue}>120+</p>
              <p className={styles.statLabel}>Brand Collaborations</p>
            </div>
          </div>
        </div>
        <div className={styles.packets}>
          <Image
            src={brandPackets}
            alt="Two packs of Whiff branded air fresheners"
            sizes="(min-width: 1920px) 950px, (min-width: 1024px) 50vw, 26rem"
          />
        </div>
      </div>
    </section>
  );
}

function CustomerGallery() {
  return (
    <section className={styles.gallery} aria-labelledby="landing-gallery-title">
      <div className={`${styles.frame} ${styles.galleryInner}`}>
        <h2 id="landing-gallery-title" className={`${styles.title} ${styles.reveal}`}>
          Real photos, <Highlight>real Whiffs</Highlight>
        </h2>
        <div className={styles.galleryGrid}>
          {CUSTOMER_PHOTOS.map((photo) => (
            <figure key={photo.alt} className={`${styles.galleryPhoto} ${styles.reveal}`}>
              <Image
                src={photo.src}
                alt={photo.alt}
                sizes="(min-width: 1920px) 260px, (min-width: 1024px) 14vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReviewWall() {
  return (
    <section className={styles.wall} aria-labelledby="landing-wall-title">
      <div className={`${styles.frame} ${styles.wallInner}`}>
        <h2 id="landing-wall-title" className={`${styles.title} ${styles.reveal}`}>
          What our customers <Highlight>say</Highlight>
        </h2>
        <div className={styles.wallGrid}>
          {REVIEW_COLUMNS.map((column, index) => (
            <div key={index} className={styles.wallColumn}>
              {column.map((review) => (
                <ReviewCard key={review.name} review={review} className={styles.reveal} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The Whiff homepage, following the client's "OG Whiff Landing Page" design. */
export default function WhiffLanding({ afterHero }: { afterHero?: ReactNode }) {
  return (
    <div className={styles.landing}>
      <Hero />
      {afterHero}
      <HowItWorks />
      <WhyChooseUs />
      <Testimonials />
      <BrandSection />
      <CustomerGallery />
      <ReviewWall />
    </div>
  );
}
