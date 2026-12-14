"use client";

import Image from "next/image";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FlipHorizontal2,
  Image as ImageIcon,
  Star,
  Tag,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import { useEffect, useId, useState, type ChangeEvent, type DragEvent } from "react";
import logoWhite from "@/assets/landing/whiff-logo-white.webp";
import sampleBaby from "@/assets/customize/sample-photo-cutout.webp";
import sampleDog from "@/assets/customize/sample-dog-cutout.webp";
import mirror from "@/assets/customize/slide2-mirror.webp";
import { CUSTOMIZE_COPY } from "./content";
import styles from "./customize.module.css";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 15 * 1024 * 1024;

/** Feature tiles on slide 2, positioned as in the PDF (percent of the slide). */
const FEATURE_TILES = [
  { icon: FlipHorizontal2, box: [10, 28.7, 28.2, 19.8] },
  { icon: ThumbsUp, box: [61.8, 28.7, 28.2, 19.8] },
  { icon: ImageIcon, box: [5.6, 49.8, 32.7, 20] },
  { icon: Tag, box: [63, 49.8, 31, 20] },
  { icon: Award, box: [7.5, 71, 28, 20] },
  { icon: Star, box: [63.5, 71, 28.5, 20] },
] as const;

/**
 * Pack options under the controls, with the PDF's sample prices. The owner has
 * not yet set real prices or pack sizes for the customizer.
 */
const PRICE_OPTIONS = [
  { original: "Rs. 500.00", price: "Rs. 300.00", badge: null },
  { original: "Rs. 500.00", price: "Rs. 300.00", badge: "Best Value" },
  { original: "Rs. 500.00", price: "Rs. 300.00", badge: null },
] as const;

const SLIDE_NAMES = ["Your photo", "Features", "Whiff vs others"] as const;

export default function CustomizePage() {
  const { features, comparison } = CUSTOMIZE_COPY;
  const uploadId = useId();
  const guidelinesId = useId();
  const [slide, setSlide] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [tier, setTier] = useState(1);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function acceptFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Please choose a JPG, PNG or WebP photo.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("That photo is over 15 MB. Please choose a smaller one.");
      return;
    }
    setError("");
    setFileName(file.name);
    setSlide(0);
    setPreviewUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return URL.createObjectURL(file);
    });
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    acceptFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    acceptFile(event.dataTransfer.files?.[0]);
  }

  function removePhoto() {
    setPreviewUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return null;
    });
    setFileName("");
    setError("");
  }

  const total = SLIDE_NAMES.length;

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <div className={styles.gallery}>
          <div
            className={`${styles.stage} ${dragging ? styles.stageDragging : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            {slide === 0 ? (
              <section className={`${styles.slide} ${styles.slideOne}`} aria-label={SLIDE_NAMES[0]}>
                <Image src={logoWhite} alt="" className={styles.logo} />
                <h2 className={styles.slideTitle}>
                  Your photo on
                  <br />a custom air freshener
                </h2>

                <div
                  className={styles.uploadZone}
                  style={{ left: "6.5%", top: "37%", width: "53%", height: "61%" }}
                >
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Your uploaded photo"
                      className={styles.uploadedPhoto}
                    />
                  ) : (
                    <label htmlFor={uploadId} className={styles.uploadPrompt}>
                      <span className={styles.uploadTitle}>Upload your photo</span>
                      <span className={styles.uploadHint}>JPG, PNG or WebP, up to 15 MB</span>
                      <span className={styles.uploadButton}>Choose photo</span>
                    </label>
                  )}
                </div>

                <svg className={styles.arrow} viewBox="0 0 100 60" aria-hidden="true">
                  <path
                    d="M4 52 C 22 16, 58 10, 90 18"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M76 8 L 91 18 L 78 27"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className={styles.freshener}>
                  <span className={styles.hangString} aria-hidden="true" />
                  <div className={styles.freshenerPhoto}>
                    {previewUrl ? (
                      <img src={previewUrl} alt="" className={styles.freshenerImage} />
                    ) : (
                      <span className={styles.freshenerPlaceholder}>Your photo</span>
                    )}
                  </div>
                </div>
              </section>
            ) : null}

            {slide === 1 ? (
              <section className={`${styles.slide} ${styles.slideTwo}`} aria-label={SLIDE_NAMES[1]}>
                <Image
                  src={mirror}
                  alt=""
                  className={styles.mirror}
                  style={{ left: "19%", top: "0%", width: "73%" }}
                  sizes="40vw"
                />
                <Image
                  src={sampleBaby}
                  alt="Example: a photo cut out and printed as a custom air freshener"
                  className={styles.babyCutout}
                  style={{ left: "34%", top: "36%", width: "34%" }}
                  sizes="20vw"
                />
                {FEATURE_TILES.map(({ icon: Icon, box }, index) => (
                  <div
                    key={features[index]}
                    className={styles.tile}
                    style={{
                      left: `${box[0]}%`,
                      top: `${box[1]}%`,
                      width: `${box[2]}%`,
                      height: `${box[3]}%`,
                    }}
                  >
                    <Icon aria-hidden="true" className={styles.tileIcon} />
                    <span className={styles.tileLabel}>{features[index]}</span>
                  </div>
                ))}
                <Image src={logoWhite} alt="" className={styles.logoBottom} />
              </section>
            ) : null}

            {slide === 2 ? (
              <section
                className={`${styles.slide} ${styles.slideThree}`}
                aria-label={SLIDE_NAMES[2]}
              >
                <Image src={logoWhite} alt="" className={styles.logoCompare} />
                <h2 className={styles.othersLabel}>Others</h2>
                <Image
                  src={sampleDog}
                  alt=""
                  className={styles.dogWhiff}
                  style={{ left: "14.8%", top: "27%", width: "23.5%" }}
                  sizes="10vw"
                />
                <Image
                  src={sampleDog}
                  alt=""
                  className={styles.dogOthers}
                  style={{ left: "62.7%", top: "27%", width: "24.5%" }}
                  sizes="10vw"
                />
                <div className={`${styles.panel} ${styles.panelWhiff}`} aria-hidden="true" />
                <div className={`${styles.panel} ${styles.panelOthers}`} aria-hidden="true" />
                <span className={styles.vs} aria-hidden="true">
                  VS
                </span>
                <ul className={styles.checkList} style={{ left: "7%", top: "55.5%" }}>
                  {comparison.whiff.map((item) => (
                    <li key={item}>
                      <CheckCircle2 aria-hidden="true" className={styles.iconYes} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <ul className={styles.checkList} style={{ left: "53.5%", top: "55.5%" }}>
                  {comparison.others.map((item) => (
                    <li key={item}>
                      <XCircle aria-hidden="true" className={styles.iconNo} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <div className={styles.galleryRow}>
            <button
              type="button"
              className={styles.navArrow}
              aria-label="Previous slide"
              onClick={() => setSlide((slide - 1 + total) % total)}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <div className={styles.thumbs} role="tablist" aria-label="Preview slides">
              {SLIDE_NAMES.map((name, index) => (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={slide === index}
                  aria-label={`${index + 1}. ${name}`}
                  title={name}
                  className={`${styles.thumb} ${slide === index ? styles.thumbActive : ""}`}
                  onClick={() => setSlide(index)}
                />
              ))}
            </div>
            <button
              type="button"
              className={styles.navArrow}
              aria-label="Next slide"
              onClick={() => setSlide((slide + 1) % total)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className={styles.buy}>
          <h1 className={styles.productTitle}>Custom Air Freshener</h1>
          <div className={styles.guidelinesRow}>
            <button
              type="button"
              className={styles.linkButton}
              aria-expanded={showGuidelines}
              aria-controls={guidelinesId}
              onClick={() => setShowGuidelines((open) => !open)}
            >
              View Guidelines
            </button>
          </div>
          {showGuidelines ? (
            <div id={guidelinesId} className={styles.guidelines}>
              Use a clear, well-lit photo of a person, pet or place. JPG, PNG or WebP, up to 15 MB.
            </div>
          ) : null}

          <div className={styles.card}>
            <span className={styles.cardLabel}>Photo</span>
            <label htmlFor={uploadId} className={styles.pillButton}>
              <span>Upload Photo</span>
              <ChevronDown aria-hidden="true" className={styles.pillIcon} />
            </label>
            <input
              id={uploadId}
              type="file"
              accept={ACCEPTED_TYPES.join(",")}
              onChange={handleChange}
              className={styles.hiddenInput}
            />
            {previewUrl ? (
              <div className={styles.photoStatus}>
                <span className={styles.fileName}>{fileName}</span>
                <button type="button" className={styles.textButton} onClick={removePhoto}>
                  Remove
                </button>
              </div>
            ) : null}
            {error ? (
              <p className={styles.error} role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <div className={styles.card}>
            <label className={styles.cardLabel} htmlFor="customize-crop">
              Crop
            </label>
            <div className={styles.selectWrap}>
              <select id="customize-crop" className={styles.select} defaultValue="" disabled>
                <option value="">Select Crop size</option>
              </select>
              <ChevronDown aria-hidden="true" className={styles.pillIcon} />
            </div>
          </div>

          <div className={styles.card}>
            <label className={styles.cardLabel} htmlFor="customize-scent">
              Scent
            </label>
            <div className={styles.selectWrap}>
              <select id="customize-scent" className={styles.select} defaultValue="" disabled>
                <option value="">Select Scent</option>
              </select>
              <ChevronDown aria-hidden="true" className={styles.pillIcon} />
            </div>
          </div>

          <div className={styles.tiers} role="radiogroup" aria-label="Pack options">
            {PRICE_OPTIONS.map((option, index) => (
              <button
                key={index}
                type="button"
                role="radio"
                aria-checked={tier === index}
                className={`${styles.tier} ${tier === index ? styles.tierActive : ""}`}
                onClick={() => setTier(index)}
              >
                {option.badge ? <span className={styles.badge}>{option.badge}</span> : null}
                <span className={styles.tierPrices}>
                  <s>{option.original}</s> <strong>{option.price}</strong>
                </span>
              </button>
            ))}
          </div>

          <div className={styles.rating} role="img" aria-label="Rated 4.6 out of 5">
            <span className={styles.stars} aria-hidden="true">
              {[0, 1, 2, 3, 4].map((index) => (
                <span key={index} className={styles.starSlot}>
                  <Star className={styles.starFill} />
                  {index === 4 ? (
                    <span className={styles.starHalf}>
                      <Star className={styles.starFill} />
                    </span>
                  ) : null}
                </span>
              ))}
            </span>
            <span className={styles.ratingValue}>4.6</span>
          </div>

          <p className={styles.totalPrice}>
            <s>Rs. 500.00</s> <strong>Rs. 199</strong>
          </p>

          <p className={styles.nextStep} role="status">
            {previewUrl
              ? "Your photo is ready. Checkout options will appear here once ordering is connected."
              : "Upload a photo to see it on your air freshener."}
          </p>
        </div>
      </div>
    </div>
  );
}
