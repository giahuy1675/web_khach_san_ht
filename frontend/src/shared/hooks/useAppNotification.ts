"use client";

import { useContext } from "react";
import { NotificationContext } from "../components/NotificationProvider";

export default function useAppNotification() {
  const notification = useContext(NotificationContext);
  if (!notification) {
    throw new Error("useAppNotification must be used within NotificationProvider.");
  }
  return notification;
}
