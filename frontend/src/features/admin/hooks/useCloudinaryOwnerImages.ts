"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, getApiErrorMessage } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import useAppNotification from "@/shared/hooks/useAppNotification";
import {
  deleteCloudinaryImage,
  getManagedCloudinaryImages,
  replaceCloudinaryImage as replaceCloudinaryImageRequest,
  setPrimaryCloudinaryImage as setPrimaryCloudinaryImageRequest,
  uploadCloudinaryImage,
  type ImageOwnerType,
  type ManagedCloudinaryImage,
} from "../services/cloudinaryImagesService";

export default function useCloudinaryOwnerImages(
  ownerType: ImageOwnerType,
  ownerId: number | null,
) {
  const router = useRouter();
  const notification = useAppNotification();
  const [result, setResult] = useState<{
    key: string;
    images: ManagedCloudinaryImage[];
    error: string | null;
  } | null>(null);
  const [altText, setAltText] = useState("");
  const [isMutating, setIsMutating] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const requestKey = `${ownerType}:${ownerId ?? "none"}:${retryKey}`;

  useEffect(() => {
    let active = true;

    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return () => {
        active = false;
      };
    }
    const authToken = token;

    async function loadImages() {
      try {
        const result = await getManagedCloudinaryImages(authToken, ownerType, ownerId);
        if (active) {
          setResult({ key: requestKey, images: result, error: null });
        }
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          clearAuthSession();
          router.replace("/dang-nhap");
          return;
        }
        if (error instanceof ApiError && error.status === 403) {
          router.replace("/");
          return;
        }
        const message = error instanceof ApiError
          ? getApiErrorMessage(error)
          : "Không thể tải danh sách ảnh.";
        notification.error(message);
        setResult({ key: requestKey, images: [], error: message });
      }
    }

    void loadImages();
    return () => {
      active = false;
    };
  }, [
    notification,
    ownerId,
    ownerType,
    requestKey,
    router,
  ]);

  async function uploadFiles(files: File[]) {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return;
    }
    setIsMutating(true);
    try {
      for (const file of files) {
        await uploadCloudinaryImage(token, ownerType, ownerId, file, altText.trim());
      }
      notification.success(
        files.length === 1
          ? "Đã tải ảnh lên Cloudinary."
          : `Đã tải ${files.length} ảnh lên Cloudinary.`,
      );
      setRetryKey((current) => current + 1);
    } catch (error) {
      notification.error(
        error instanceof ApiError ? getApiErrorMessage(error) : "Không thể tải ảnh lên Cloudinary.",
      );
      setRetryKey((current) => current + 1);
    } finally {
      setIsMutating(false);
    }
  }

  async function setPrimaryImage(id: number) {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return;
    }

    setIsMutating(true);
    try {
      await setPrimaryCloudinaryImageRequest(token, id);
      notification.success("Đã đặt ảnh chính.");
      setRetryKey((current) => current + 1);
    } catch (error) {
      notification.error(
        error instanceof ApiError ? getApiErrorMessage(error) : "Không thể đặt ảnh chính.",
      );
      setRetryKey((current) => current + 1);
    } finally {
      setIsMutating(false);
    }
  }

  async function replaceImage(id: number, file: File) {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return;
    }

    setIsMutating(true);
    try {
      await replaceCloudinaryImageRequest(token, id, file);
      notification.success("Đã thay ảnh tại vị trí đã chọn.");
      setRetryKey((current) => current + 1);
    } catch (error) {
      notification.error(
        error instanceof ApiError ? getApiErrorMessage(error) : "Không thể thay ảnh.",
      );
      setRetryKey((current) => current + 1);
    } finally {
      setIsMutating(false);
    }
  }

  async function removeImage(id: number) {
    const token = getAuthSessionToken();
    if (!token) {
      router.replace("/dang-nhap");
      return;
    }
    setIsMutating(true);
    try {
      await deleteCloudinaryImage(token, id);
      notification.success("Đã xóa ảnh khỏi Cloudinary.");
      setRetryKey((current) => current + 1);
    } catch (error) {
      notification.error(
        error instanceof ApiError ? getApiErrorMessage(error) : "Không thể xóa ảnh.",
      );
    } finally {
      setIsMutating(false);
    }
  }

  return {
    images: result?.key === requestKey ? result.images : [],
    error: result?.key === requestKey ? result.error : null,
    altText,
    setAltText,
    isLoading: result?.key !== requestKey,
    isMutating,
    uploadFiles,
    setPrimaryImage,
    replaceImage,
    removeImage,
    retry: () => setRetryKey((current) => current + 1),
  };
}
