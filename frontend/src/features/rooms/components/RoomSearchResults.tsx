"use client";

import { useMemo, useState } from "react";
import type { RoomSearchCriteria, RoomSearchResult } from "../types";
import { roomsPageContent } from "@/config/roomsPage";
import RoomSearchResultCard from "./RoomSearchResultCard";
import styles from "./RoomSearchResults.module.css";

type SortOrder = "lowestPrice" | "highestPrice";

function formatDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export default function RoomSearchResults({
  criteria,
  results,
}: {
  criteria: RoomSearchCriteria;
  results: RoomSearchResult[];
}) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("lowestPrice");
  const sortedResults = useMemo(
    () => [...results].sort((left, right) => (
      sortOrder === "lowestPrice"
        ? left.totalPrice - right.totalPrice
        : right.totalPrice - left.totalPrice
    )),
    [results, sortOrder],
  );

  return (
    <div className={styles.results}>
      <div className={styles.summary}>
        <div>
          <p>
            {formatDate(criteria.checkInDate)} – {formatDate(criteria.checkOutDate)}
            {" · "}
            {roomsPageContent.search.criteriaSummary(criteria.rooms, criteria.adults, criteria.children)}
          </p>
        </div>
      </div>

      <div className={styles.sortBar}>
        <div className={styles.sortOptions} role="group" aria-label={roomsPageContent.search.sortLabel}>
          <strong>{roomsPageContent.search.sortLabel}</strong>
          <button
            className={sortOrder === "lowestPrice" ? styles.sortActive : ""}
            type="button"
            aria-pressed={sortOrder === "lowestPrice"}
            onClick={() => setSortOrder("lowestPrice")}
          >
            {roomsPageContent.search.sortLowestPrice}
          </button>
          <button
            className={sortOrder === "highestPrice" ? styles.sortActive : ""}
            type="button"
            aria-pressed={sortOrder === "highestPrice"}
            onClick={() => setSortOrder("highestPrice")}
          >
            {roomsPageContent.search.sortHighestPrice}
          </button>
        </div>
      </div>

      <div className={styles.resultCount}>
        <p>{roomsPageContent.search.resultCount(results.length)}</p>
      </div>

      {sortedResults.length ? (
        <div className={styles.list}>
          {sortedResults.map((result) => (
            <RoomSearchResultCard
              key={result.roomTypeId}
              criteria={criteria}
              result={result}
            />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>{roomsPageContent.search.emptyMessage}</p>
      )}
    </div>
  );
}
