import type { Metadata } from "next";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { siteConfig } from "@/config/site";
import NotificationProvider from "@/shared/components/NotificationProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body suppressHydrationWarning>
        <AntdRegistry>
          <NotificationProvider>{children}</NotificationProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
