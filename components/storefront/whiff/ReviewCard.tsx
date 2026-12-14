import { Star } from "lucide-react";
import type { Review } from "./content";
import styles from "./landing.module.css";

function StarIcon() {
  return <Star fill="currentColor" strokeWidth={1.5} strokeLinejoin="round" aria-hidden />;
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className={styles.stars} role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((position) => {
        const full = rating >= position;
        const half = !full && rating >= position - 0.5;
        return (
          <span key={position} className={`${styles.star} ${full ? "" : styles.starEmpty}`}>
            <StarIcon />
            {half && (
              <span className={styles.starHalf} style={{ color: "var(--blue)" }}>
                <StarIcon />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

function VerifiedTick() {
  return (
    <svg className={styles.tick} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="12" fill="var(--tick)" />
      <path
        d="M7 12.4l3.2 3.1L17 8.8"
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ReviewCard({
  review,
  className = "",
}: {
  review: Review;
  className?: string;
}) {
  return (
    <figure className={`${styles.card} ${className}`}>
      <div className={styles.cardHead}>
        <Stars rating={review.rating} />
        <figcaption className={styles.reviewer}>
          {review.name}
          <VerifiedTick />
        </figcaption>
      </div>
      <blockquote className={styles.cardText}>{review.text}</blockquote>
    </figure>
  );
}
