"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { roomsPageContent } from "@/config/roomsPage";
import type { RoomSearchCriteria, RoomSearchResult } from "../types";
import styles from "./RoomSearchResults.module.css";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export default function RoomSearchResultCard({
  result,
  criteria,
}: {
  result: RoomSearchResult;
  criteria: RoomSearchCriteria;
}) {
  const { room } = result;
  const images = room.gallery ?? [];
  const [imageIndex, setImageIndex] = useState(0);
  const mobileGalleryRef = useRef<HTMLDivElement>(null);
  const bookingQuery = new URLSearchParams({
    roomTypeId: String(result.roomTypeId),
    checkIn: criteria.checkInDate,
    checkOut: criteria.checkOutDate,
    rooms: String(criteria.rooms),
    adults: String(criteria.adults),
    children: String(criteria.children),
    petsIncluded: String(criteria.petsIncluded),
  });

  function moveImage(offset: number) {
    const nextIndex = (imageIndex + offset + images.length) % images.length;
    setImageIndex(nextIndex);

    if (window.matchMedia("(max-width: 900px)").matches) {
      mobileGalleryRef.current?.children[nextIndex]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }

  function updateImageIndex(gallery: HTMLDivElement) {
    const galleryCenter = gallery.getBoundingClientRect().left + gallery.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    Array.from(gallery.children).forEach((slide, index) => {
      const bounds = slide.getBoundingClientRect();
      const distance = Math.abs(bounds.left + bounds.width / 2 - galleryCenter);
      if (distance < closestDistance) {
        closestIndex = index;
        closestDistance = distance;
      }
    });

    setImageIndex((current) => current === closestIndex ? current : closestIndex);
  }

  return (
    <article className={styles.card}>
      <div className={styles.image}>
        {images.length > 0 ? (
          <Image
            className={styles.desktopImage}
            src={images[imageIndex]}
            alt={room.name}
            fill
            unoptimized
            sizes="(max-width: 760px) 100vw, 55vw"
          />
        ) : (
          <span className={styles.imagePlaceholder}>{roomsPageContent.search.imageUnavailable}</span>
        )}
        {images.length > 1 ? (
          <div
            ref={mobileGalleryRef}
            className={styles.mobileGallery}
            role="region"
            tabIndex={0}
            aria-label={`${roomsPageContent.list.imageGallery}: ${room.name}`}
            onScroll={(event) => updateImageIndex(event.currentTarget)}
          >
            {images.map((src, index) => (
              <div className={styles.mobileSlide} key={`${src}-${index}`}>
                <Image
                  src={src}
                  alt={`${room.name} - ${index + 1}`}
                  fill
                  unoptimized
                  sizes="calc(100vw - 38px)"
                />
              </div>
            ))}
          </div>
        ) : null}
        {images.length > 1 ? (
          <div className={styles.imageControls}>
            <button type="button" aria-label={roomsPageContent.search.previousImage} onClick={() => moveImage(-1)}>←</button>
            <span aria-live="polite">{imageIndex + 1} / {images.length}</span>
            <button type="button" aria-label={roomsPageContent.search.nextImage} onClick={() => moveImage(1)}>→</button>
          </div>
        ) : null}
      </div>

      <div className={styles.content}>
        <div className={styles.titleRow}>
          <h3>{room.name}</h3>
          {room.hasDetailPage ? (
            <Link href={`${roomsPageContent.href}/${room.id}`}>{roomsPageContent.search.detail} ›</Link>
          ) : null}
        </div>
        <ul className={styles.highlights}>
          {room.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
        </ul>
        {room.amenities?.length ? (
          <ul className={styles.amenities}>
            {room.amenities.slice(0, 4).map((amenity) => (
              <li key={amenity.id}>{amenity.name}</li>
            ))}
          </ul>
        ) : null}
        <p className={styles.description}>{room.description}</p>

        <div className={styles.bookingSection}>
          <div className={styles.pricePanel}>
            <p>{roomsPageContent.search.priceForNights(result.nights)}</p>
            <strong>{currencyFormatter.format(result.totalPrice)}</strong>
            <span>{currencyFormatter.format(result.pricePerNight)} {roomsPageContent.search.perNight}</span>
            <small>{roomsPageContent.search.staffConfirmation}</small>
          </div>

          <Link
            className={styles.contactButton}
            href={`${roomsPageContent.search.bookingHref}?${bookingQuery.toString()}`}
          >
            {roomsPageContent.search.contact}
          </Link>
        </div>
      </div>
    </article>
  );
}
