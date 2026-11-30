import Link from "next/link";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { authContent } from "@/config/auth";
import SiteFooter from "@/shared/components/layout/SiteFooter";
import styles from "./AuthShell.module.css";

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-white">
      <header className={styles.header}>
        <Link className={styles.brandLink} href="/" aria-label={authContent.backLabel}>
          <span className={styles.menuMark} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className={styles.brand}>
            <span className={styles.brandName}>{siteConfig.brandMark}</span>
            <span className={styles.brandCaption}>{siteConfig.brandCaption}</span>
          </span>
        </Link>

        <div className={styles.headerActions}>
          <a className={styles.contact} href={`tel:${siteConfig.footer.phone.replaceAll(" ", "")}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5.2 3.8 8 3.2l2.1 4.9-2 1.5a15 15 0 0 0 6.3 6.3l1.5-2 4.9 2.1-.6 2.8a2 2 0 0 1-2.2 1.6A17.5 17.5 0 0 1 3.6 6a2 2 0 0 1 1.6-2.2Z" />
            </svg>
            {authContent.headerContact}
          </a>
          <span className={styles.language} aria-label="Ngôn ngữ: Tiếng Việt">
            VI
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m3 6 5 5 5-5" />
            </svg>
          </span>
        </div>
      </header>

      <main className="flex flex-1 flex-col">{children}</main>

      <SiteFooter />
    </div>
  );
}
