"use client";

import { createContext, useMemo, type ReactNode } from "react";
import { notification } from "antd";

export type AppNotification = {
  success: (description: string, title?: string) => void;
  info: (description: string, title?: string) => void;
  warning: (description: string, title?: string) => void;
  error: (description: string, title?: string) => void;
};

export const NotificationContext = createContext<AppNotification | null>(null);

const defaultTitles = {
  success: "Thành công",
  info: "Thông tin",
  warning: "Cần chú ý",
  error: "Đã xảy ra lỗi",
} as const;

type NotificationProviderProps = {
  children: ReactNode;
};

export default function NotificationProvider({ children }: NotificationProviderProps) {
  const [api, contextHolder] = notification.useNotification();
  const appNotification = useMemo<AppNotification>(() => {
    function open(
      type: keyof AppNotification,
      description: string,
      title?: string,
    ) {
      api[type]({
        message: title ?? defaultTitles[type],
        description,
        placement: "topRight",
        duration: 4.5,
      });
    }

    return {
      success: (description, title) => open("success", description, title),
      info: (description, title) => open("info", description, title),
      warning: (description, title) => open("warning", description, title),
      error: (description, title) => open("error", description, title),
    };
  }, [api]);

  return (
    <NotificationContext.Provider value={appNotification}>
      {contextHolder}
      {children}
    </NotificationContext.Provider>
  );
}
