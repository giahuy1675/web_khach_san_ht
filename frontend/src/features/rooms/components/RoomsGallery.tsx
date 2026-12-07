"use client";

import Image from "next/image";
import { useRef } from "react";
import { roomsPageContent } from "@/config/roomsPage";
import useLoopCarousel from "@/shared/hooks/useLoopCarousel";
import styles from "./RoomsGallery.module.css";

type RoomsGalleryProps = {
  images: string[];
  roomName: string;
  isLoading: boolean;
  error: string | null;
};

export default function RoomsGallery({ images, roomName, isLoading, error }: RoomsGalleryProps) {
  const { label, previousLabel, nextLabel } = roomsPageContent.gallery;
  const count = images.length;
  const trackRef = useRef<HTMLUListElement>(null);
  const { active, isDragging, prev, next, goTo } = useLoopCarousel(trackRef, count > 1 ? count : 0);
  // 3 bản sao để băng chuyền có thể kéo vòng liên tục.
  const slides = [...images, ...images, ...images];

  return (
    <section
      className={styles.gallery}
      aria-roledescription={count > 1 ? "carousel" : undefined}
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          prev();
        } else if (event.key === "ArrowRight") {
          next();
        }
      }}
    >
      {isLoading || error || count === 0 ? (
        <div className={styles.placeholder} role={error ? "alert" : "status"}>
          {isLoading ? roomsPageContent.list.loading : error ?? roomsPageContent.list.imageUnavailable}
        </div>
      ) : count === 1 ? (
        <div className={styles.singleSlide}>
          <Image src={images[0]} alt={roomName} fill unoptimized
            sizes="(max-width: 900px) 90vw, 60vw" />
        </div>
      ) : (
        <>
          <ul
            ref={trackRef}
            className={`${styles.track} ${isDragging ? styles.dragging : ""}`}
            style={{ "--position": count } as React.CSSProperties}
          >
            {slides.map((image, index) => {
              const isMiddleSet = index >= count && index < count * 2;
              const isActive = isMiddleSet && index % count === active;

              return (
                <li
                  key={`${index}-${image}`}
                  className={styles.slide}
                  aria-hidden={!isActive}
                  onClick={() => goTo(index)}
                >
                  <Image
                    src={image}
                    alt={isMiddleSet ? `${roomName} - ${index % count + 1}` : ""}
                    fill
                    unoptimized
                    quality={100}
                    loading="eager"
                    sizes="(max-width: 900px) 90vw, 60vw"
                    draggable={false}
                  />
                </li>
              );
            })}
          </ul>

          <button
            className={`${styles.arrow} ${styles.arrowPrev}`}
            type="button"
            aria-label={previousLabel}
            onClick={prev}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m10 3-5 5 5 5" />
            </svg>
          </button>
          <button
            className={`${styles.arrow} ${styles.arrowNext}`}
            type="button"
            aria-label={nextLabel}
            onClick={next}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
        </>
      )}
    </section>
  );
}
