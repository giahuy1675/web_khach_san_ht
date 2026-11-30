"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AppstoreOutlined,
  CalendarOutlined,
  HomeOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { ConfigProvider, Menu } from "antd";
import type { MenuProps } from "antd";
import { ApiError } from "@/shared/lib/apiClient";
import { clearAuthSession, getAuthSessionToken } from "@/shared/lib/authSession";
import { getCurrentUser, type CurrentUser } from "@/shared/services/currentUserService";
import styles from "./AdminDashboard.module.css";

type MenuItem = Required<MenuProps>["items"][number];

const items: MenuItem[] = [
  {
    key: "/admin",
    label: "Tổng quan",
    icon: <AppstoreOutlined />,
  },
  {
    type: "divider",
  },
  {
    key: "management",
    label: "Quản lý",
    icon: <HomeOutlined />,
    children: [
      {
        key: "catalog",
        label: "Danh mục",
        type: "group",
        children: [
          {
            key: "/admin/hang-phong",
            label: "Hạng phòng",
          },
        ],
      },
      {
        key: "operations",
        label: "Nghiệp vụ",
        type: "group",
        children: [
          {
            key: "bookings",
            label: "Đặt phòng",
            icon: <CalendarOutlined />,
            disabled: true,
          },
          {
            key: "staff",
            label: "Nhân viên",
            icon: <TeamOutlined />,
            disabled: true,
          },
        ],
      },
    ],
  },
];

type AdminShellProps = {
  children: ReactNode;
};

export default function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function verifyAdministrator() {
      setIsLoading(true);
      setErrorMessage("");
      const token = getAuthSessionToken();

      if (!token) {
        router.replace("/dang-nhap");
        return;
      }

      try {
        const user = await getCurrentUser(token);
        if (!user.roles.includes("Administrator")) {
          router.replace("/");
          return;
        }

        if (isCurrent) setCurrentUser(user);
      } catch (error) {
        if (!isCurrent) return;

        if (error instanceof ApiError && error.status === 401) {
          clearAuthSession();
          router.replace("/dang-nhap");
          return;
        }

        setErrorMessage(
          "Không thể xác minh quyền quản trị. Hãy kiểm tra kết nối backend và thử lại.",
        );
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void verifyAdministrator();
    return () => {
      isCurrent = false;
    };
  }, [retryKey, router]);

  function signOut() {
    clearAuthSession();
    router.replace("/dang-nhap");
  }

  const onMenuClick: MenuProps["onClick"] = ({ key }) => {
    if (key.startsWith("/admin")) router.push(key);
  };

  if (isLoading || (!currentUser && !errorMessage)) {
    return (
      <main className={styles.loading} aria-live="polite">
        Đang xác minh quyền quản trị...
      </main>
    );
  }

  if (errorMessage) {
    return (
      <main className={styles.errorPage}>
        <section className={styles.errorCard} role="alert">
          <h1>Chưa thể mở trang quản trị</h1>
          <p>{errorMessage}</p>
          <button
            className={styles.primaryButton}
            type="button"
            onClick={() => setRetryKey((current) => current + 1)}
          >
            Thử lại
          </button>
        </section>
      </main>
    );
  }

  if (!currentUser) return null;

  const isOverview = pathname === "/admin";
  const isRoomTypes = pathname.startsWith("/admin/hang-phong");
  const selectedKey = isRoomTypes ? "/admin/hang-phong" : isOverview ? "/admin" : "";

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link className={styles.brand} href="/admin">
          <span className={styles.brandName}>RIVER HOTEL</span>
          <span className={styles.brandLocation}>HÀ TIÊN</span>
        </Link>

        <nav className={styles.navigation} aria-label="Điều hướng quản trị">
          <ConfigProvider
            theme={{
              token: {
                colorPrimary: "#343a40",
                borderRadius: 2,
                fontFamily: "Arial, Helvetica, sans-serif",
              },
              components: {
                Menu: {
                  itemHoverColor: "#343a40",
                  itemSelectedBg: "#f1f2f3",
                  itemSelectedColor: "#202124",
                },
              },
            }}
          >
            <Menu
              mode="inline"
              items={items}
              defaultOpenKeys={["management"]}
              selectedKeys={[selectedKey]}
              onClick={onMenuClick}
            />
          </ConfigProvider>
        </nav>

        <p className={styles.sidebarNote}>Hệ thống quản lý River Hotel Hà Tiên</p>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <span className={styles.eyebrow}>QUẢN TRỊ</span>
          <div className={styles.account}>
            <Link className={styles.siteLink} href="/">
              Xem website
            </Link>
            <span className={styles.email}>{currentUser.email}</span>
            <button className={styles.signOutButton} type="button" onClick={signOut}>
              Đăng xuất
            </button>
          </div>
        </header>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
