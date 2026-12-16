"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ApiOutlined,
  AppstoreOutlined,
  CalendarOutlined,
  DollarOutlined,
  HomeOutlined,
  PictureOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { ConfigProvider, Menu, Modal } from "antd";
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
          {
            key: "/admin/phong",
            label: "Phòng",
          },
          {
            key: "/admin/tien-nghi",
            label: "Tiện nghi",
          },
          {
            key: "/admin/hinh-anh",
            label: "Thư viện ảnh",
            icon: <PictureOutlined />,
          },
        ],
      },
      {
        key: "operations",
        label: "Nghiệp vụ",
        type: "group",
        children: [
          {
            key: "/admin/gia-theo-mua",
            label: "Giá theo mùa",
            icon: <DollarOutlined />,
          },
          {
            key: "/admin/dat-phong",
            label: "Đặt phòng",
            icon: <CalendarOutlined />,
          },
          {
            key: "/admin/nhan-vien",
            label: "Nhân viên",
            icon: <TeamOutlined />,
          },
          {
            key: "/admin/kiotviet",
            label: "Kết nối KiotViet",
            icon: <ApiOutlined />,
          },
        ],
      },
    ],
  },
];

const adminPages = [
  {
    path: "/admin",
    title: "Tổng quan",
    description: "Theo dõi trạng thái các phòng theo tầng và mở thông tin từng phòng.",
  },
  {
    path: "/admin/hang-phong",
    title: "Hạng phòng",
    description: "Quản lý giá, sức chứa, tiện nghi và trạng thái kinh doanh.",
  },
  {
    path: "/admin/phong",
    title: "Phòng",
    description: "Quản lý phòng vật lý, hạng phòng và tình trạng vận hành.",
  },
  {
    path: "/admin/tien-nghi",
    title: "Tiện nghi",
    description: "Quản lý danh mục tiện nghi và gán tiện nghi cho hạng phòng.",
  },
  {
    path: "/admin/hinh-anh",
    title: "Thư viện ảnh",
    description: "Quản lý ảnh dùng chung của khách sạn; ảnh phòng nằm trong form quản lý tương ứng.",
  },
  {
    path: "/admin/gia-theo-mua",
    title: "Giá theo mùa",
    description: "Quản lý lịch giá theo năm, mùa, ngày lễ và hạng phòng.",
  },
  {
    path: "/admin/dat-phong",
    title: "Đặt phòng",
    description: "Quản lý xác nhận, xếp phòng, nhận phòng và trả phòng.",
  },
  {
    path: "/admin/nhan-vien",
    title: "Nhân viên",
    description: "Danh sách tài khoản lễ tân và tạo tài khoản mới.",
  },
  {
    path: "/admin/kiotviet",
    title: "Kết nối KiotViet",
    description: "Cấu hình mã bảo mật, gian hàng KiotViet Hotel và kiểm tra kết nối đồng bộ dữ liệu.",
  },
] as const;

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

  function confirmSignOut() {
    Modal.confirm({
      title: "Xác nhận đăng xuất",
      content: "Bạn có chắc chắn muốn đăng xuất?",
      okText: "Đăng xuất",
      cancelText: "Hủy",
      onOk: signOut,
    });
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

  const activePage =
    adminPages.find(
      (page) =>
        pathname === page.path
        || (page.path !== "/admin" && pathname.startsWith(`${page.path}/`)),
    ) ?? adminPages[0];

  return (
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
            itemSelectedBg: "#eee5d9",
            itemSelectedColor: "#5e4328",
          },
        },
      }}
    >
      <div className={styles.shell}>
        <aside className={styles.sidebar}>
          <Link className={styles.brand} href="/admin">
            <span className={styles.brandName}>RIVER HOTEL</span>
            <span className={styles.brandLocation}>HÀ TIÊN</span>
          </Link>

          <nav className={styles.navigation} aria-label="Điều hướng quản trị">
            <Menu
              mode="inline"
              items={items}
              defaultOpenKeys={["management"]}
              selectedKeys={[activePage.path]}
              onClick={onMenuClick}
            />
          </nav>

          <p className={styles.sidebarNote}>Hệ thống quản lý River Hotel Hà Tiên</p>
          <button className={styles.signOutButton} type="button" onClick={confirmSignOut}>
            Đăng xuất
          </button>
        </aside>

        <div className={styles.main}>
          <header className={styles.topbar}>
            <div className={styles.pageHeading}>
              <h1>{activePage.title}</h1>
              <p>{activePage.description}</p>
            </div>
            <div className={styles.account}>
              <span className={styles.email}>{currentUser.email}</span>
            </div>
          </header>
          <main className={styles.content}>{children}</main>
        </div>
      </div>
    </ConfigProvider>
  );
}
