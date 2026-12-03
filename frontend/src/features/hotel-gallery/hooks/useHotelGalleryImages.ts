"use client";

import { useEffect, useState } from "react";
import { galleryContent } from "@/config/gallery";
import { getHotelGalleryImages, type HotelGalleryImage } from "../services/hotelGalleryService";

const fallbackImages: HotelGalleryImage[] = galleryContent.images.map((image, index) => ({
  id: index,
  secureUrl: image.src,
  altText: image.alt,
  displayOrder: index,
}));

export default function useHotelGalleryImages() {
  const [images, setImages] = useState(fallbackImages);

  useEffect(() => {
    let active = true;

    async function loadImages() {
      try {
        const result = await getHotelGalleryImages();
        if (active && result.length > 0) setImages(result);
      } catch (error) {
        console.error("Could not load Cloudinary hotel gallery images.", error);
      }
    }

    void loadImages();
    return () => {
      active = false;
    };
  }, []);

  return images.map((image) => ({
    src: image.secureUrl,
    alt: image.altText ?? "",
  }));
}
