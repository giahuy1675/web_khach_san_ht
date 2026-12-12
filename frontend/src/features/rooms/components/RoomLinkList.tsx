"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { roomsPageContent } from "@/config/roomsPage";
import { siteConfig } from "@/config/site";
import HotelIcon from "@/shared/components/icons/HotelIcon";
import { useRoomSearch } from "../hooks/useRoomSearch";
import type { Room } from "../types";
import RoomSearchResults from "./RoomSearchResults";
import styles from "./RoomLinkList.module.css";

function RoomListItem({ room }: { room: Room }) {
  const [imageIndex, setImageIndex] = useState(0);
  const images = room.gallery ?? [];
  const { list } = roomsPageContent;

  function moveImage(offset: number) {
    setImageIndex((current) => (current + offset + images.length) % images.length);
  }

  return (
    <li className={styles.card}>
      <div className={`${styles.image} ${images.length > 1 ? styles.imageWithGallery : ""}`}>
        {images.length > 0 ? (
          <>
            <Image src={images[imageIndex]} alt={room.name} fill unoptimized
              sizes="(max-width: 760px) 100vw, 60vw" />
            {images.length > 1 ? (
              <div className={styles.imageControls}>
                <button type="button" aria-label={`${room.name}: ${list.previousImage}`}
                  onClick={() => moveImage(-1)}>←</button>
                <span aria-live="polite">{imageIndex + 1} / {images.length}</span>
                <button type="button" aria-label={`${room.name}: ${list.nextImage}`}
                  onClick={() => moveImage(1)}>→</button>
              </div>
            ) : null}
          </>
        ) : <span className={styles.imagePlaceholder}>{list.imageUnavailable}</span>}
      </div>
      {images.length > 1 ? (
        <div className={styles.mobileGallery} role="region" tabIndex={0}
          aria-label={`${list.imageGallery}: ${room.name}`}>
          {images.map((src, index) => (
            <div className={styles.mobileSlide} key={`${src}-${index}`}>
              <Image src={src} alt={`${room.name} - ${index + 1}`} fill unoptimized sizes="90vw" />
            </div>
          ))}
        </div>
      ) : null}
      <div className={styles.content}>
        <h2>{room.name}</h2>
        <ul className={styles.highlights}>
          {room.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
        </ul>
        <p className={styles.description}>{room.description}</p>
        {room.amenities && room.amenities.length > 0 ? (
          <ul className={styles.amenities}>
            {room.amenities.slice(0, 6).map((amenity) => (
              <li key={amenity.id}>
                <HotelIcon name={amenity.iconName ?? "info"} />
                <span>{amenity.name}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <Link className={styles.action}
          href={room.hasDetailPage ? `${roomsPageContent.href}/${room.id}` : roomsPageContent.detail.bookHref}>
          {room.hasDetailPage ? list.detail : list.contact}
        </Link>
      </div>
    </li>
  );
}

export default function RoomLinkList() {
  const { rooms, searchResults, searchCriteria, isLoading, error } = useRoomSearch();
  const { list } = roomsPageContent;
  const isSearching = searchCriteria !== null;

  return (
    <section
      id={siteConfig.sections.rooms}
      className={`${styles.section} ${isSearching ? styles.searchSection : ""}`}
      aria-labelledby="rooms-page-title"
    >
      <h1 id="rooms-page-title">
        {isSearching ? roomsPageContent.search.pageTitle : roomsPageContent.title}
      </h1>
      {isLoading ? (
        <p className={styles.status} aria-live="polite">
          {isSearching ? roomsPageContent.search.loading : list.loading}
        </p>
      )
        : error ? <p className={styles.status} role="alert">{error}</p>
          : isSearching && searchResults ? (
            <RoomSearchResults criteria={searchCriteria} results={searchResults} />
          )
          : rooms.length === 0 ? <p className={styles.status}>{list.empty}</p>
            : <>
              <p className={styles.count}>{list.count(rooms.length)}</p>
              <ul className={styles.list}>
                {rooms.map((room) => <RoomListItem key={room.id} room={room} />)}
              </ul>
            </>}
    </section>
  );
}
