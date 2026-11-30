import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { authContent } from "@/config/auth";
import { assetPath } from "@/shared/lib/assets";
import styles from "./AuthPageFrame.module.css";

type AuthPageFrameProps = {
  children: ReactNode;
  variant?: "default" | "registration";
};

export default function AuthPageFrame({ children, variant = "default" }: AuthPageFrameProps) {
  const isRegistration = variant === "registration";

  return (
    <section className={styles.frame}>
      <div className={`${styles.formPanel} ${isRegistration ? styles.registrationFormPanel : ""}`}>
        <div className={styles.content}>
          <Link
            className={styles.backLink}
            href="/"
            aria-label={isRegistration ? authContent.register.backLabel : authContent.backLabel}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5m7 7-7-7 7-7" />
            </svg>
            {isRegistration ? authContent.register.backLabel : authContent.backLabel}
          </Link>
          {children}
        </div>
      </div>
      <div className={`${styles.imagePanel} ${isRegistration ? styles.registrationImagePanel : ""}`}>
        <div className={styles.imageStage}>
          <Image
            className={styles.image}
            src={assetPath("/images/mega-menu/stay.jpg")}
            alt="Khu vực hồ bơi và không gian nghỉ dưỡng nhiệt đới"
            fill
            loading="eager"
            sizes="(max-width: 820px) 100vw, 50vw"
          />
          <div className={styles.imageCaption}>
            <p className={styles.eyebrow}>{authContent.heroEyebrow}</p>
            <h2>{authContent.heroTitle}</h2>
            <p>{authContent.heroDescription}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
