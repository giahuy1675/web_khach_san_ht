"use client";

import Link from "next/link";
import { useMemo } from "react";
import { roomsPageContent } from "@/config/roomsPage";
import { useSearchParamsSnapshot } from "@/shared/hooks/useSearchParamsSnapshot";
import styles from "./RoomsBreadcrumb.module.css";

export default function RoomsBreadcrumb({ currentLabel }: { currentLabel?: string }) {
  const search = useSearchParamsSnapshot();
  const searchParams = useMemo(() => new URLSearchParams(search), [search]);
  const hasSearchCriteria = Boolean(searchParams.get("checkIn") || searchParams.get("checkOut"));
  const { breadcrumb, breadcrumbLabel, href } = roomsPageContent;
  const items = currentLabel
    ? [...breadcrumb.slice(0, -1), { label: "Phòng", href }, { label: currentLabel, href: null }]
    : breadcrumb;

  return (
    <nav
      className={`${styles.breadcrumb} ${hasSearchCriteria ? styles.hideOnMobile : ""}`}
      aria-label={breadcrumbLabel}
    >
      <ol>
        {items.map((item) => (
          <li key={item.label}>
            {item.href ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
