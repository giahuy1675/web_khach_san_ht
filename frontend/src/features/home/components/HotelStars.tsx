"use client";

import UseAnimations from "react-useanimations";
import star from "react-useanimations/lib/star";
import styles from "./HomeIntro.module.css";

export default function HotelStars() {
  return (
    <div className={styles.stars} role="img" aria-label="Khách sạn 4,5 sao">
      {Array.from({ length: 4 }, (_, index) => (
        <UseAnimations key={index} animation={star} size={32} active aria-hidden="true" />
      ))}
      <span className={styles.halfStar} aria-hidden="true">
        <UseAnimations animation={star} size={32} active={false} />
        <span className={styles.halfStarFill}>
          <UseAnimations animation={star} size={32} active />
        </span>
      </span>
    </div>
  );
}
