"use client";

import type { FormEvent } from "react";
import { footerContent } from "@/config/footer";
import useAppNotification from "@/shared/hooks/useAppNotification";
import styles from "./FooterNewsletter.module.css";

export default function FooterNewsletter() {
  const { title, placeholder, submitLabel, successMessage } = footerContent.newsletter;
  const notification = useAppNotification();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    notification.success(successMessage);
  };

  return (
    <form className={styles.newsletter} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor="footer-newsletter-email">
        {title}
      </label>
      <div className={styles.field}>
        <input
          id="footer-newsletter-email"
          type="email"
          name="email"
          placeholder={placeholder}
          autoComplete="email"
          required
        />
        <button type="submit" aria-label={submitLabel}>
          <svg viewBox="0 0 30 12" aria-hidden="true">
            <path d="M0 6h28M23 1l5 5-5 5" />
          </svg>
        </button>
      </div>
    </form>
  );
}
