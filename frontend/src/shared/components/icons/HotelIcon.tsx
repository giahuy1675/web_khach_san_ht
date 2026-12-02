import type { ReactNode } from "react";
import type { HotelIconName } from "@/shared/types/hotelIcons";

type HotelIconOption = {
  value: HotelIconName;
  label: string;
};

export const hotelIconOptions = [
  { value: "pool", label: "Bể bơi ngoài trời" },
  { value: "spa", label: "Trị liệu spa" },
  { value: "family", label: "Phòng gia đình" },
  { value: "fitness", label: "Trung tâm thể dục" },
  { value: "shuttle", label: "Đưa đón" },
  { value: "breakfast", label: "Bữa sáng" },
  { value: "wifi", label: "Wi-Fi" },
  { value: "parking", label: "Bãi đỗ xe" },
  { value: "door", label: "Không gian phòng" },
  { value: "bed-double", label: "Giường đôi" },
  { value: "bed-single", label: "Giường đơn" },
  { value: "shower", label: "Phòng tắm" },
  { value: "hair-dryer", label: "Máy sấy tóc" },
  { value: "towel", label: "Khăn tắm" },
  { value: "tv", label: "TV" },
  { value: "telephone", label: "Điện thoại bàn" },
  { value: "desk", label: "Bàn làm việc" },
  { value: "food", label: "Thực phẩm và đồ uống" },
  { value: "kettle", label: "Ấm đun nước" },
  { value: "info", label: "Dịch vụ khác" },
] satisfies readonly HotelIconOption[];

const iconAliases: Record<string, HotelIconName> = {
  bed: "bed-double",
  WifiOutlined: "wifi",
  ThunderboltOutlined: "info",
  DesktopOutlined: "tv",
  CarOutlined: "parking",
  CoffeeOutlined: "breakfast",
  EnvironmentOutlined: "pool",
  DashboardOutlined: "fitness",
  SafetyCertificateOutlined: "info",
  FireOutlined: "info",
  PhoneOutlined: "telephone",
  CustomerServiceOutlined: "info",
  MedicineBoxOutlined: "info",
  BulbOutlined: "info",
  HeartOutlined: "spa",
};

const paths: Record<HotelIconName, ReactNode> = {
  pool: (
    <>
      <path d="M8 15V6.5a2 2 0 0 1 4 0M15 15V6.5a2 2 0 0 1 4 0M8 9.5h7M8 12.5h7" />
      <path d="M2.5 19c1.5 0 1.5-1.2 3-1.2s1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2" />
    </>
  ),
  spa: (
    <>
      <path d="M12 20c-4.2-1-7-4.2-7-9 3.8 0 7 2 7 5.2 0-3.2 3.2-5.2 7-5.2 0 4.8-2.8 8-7 9Z" />
      <path d="M12 16V6.5" />
    </>
  ),
  family: (
    <>
      <circle cx="12" cy="6" r="2.2" />
      <circle cx="5.5" cy="8.5" r="1.8" />
      <circle cx="18.5" cy="8.5" r="1.8" />
      <path d="M8.5 20v-5.5a3.5 3.5 0 0 1 7 0V20M2.5 18v-3a3 3 0 0 1 3-3M21.5 18v-3a3 3 0 0 0-3-3" />
    </>
  ),
  fitness: <path d="M6.5 6.5v11m11-11v11m-14-8v6m17-6v6m-14-3h11" />,
  shuttle: (
    <>
      <rect x="4" y="4" width="16" height="13" rx="2.5" />
      <path d="M4 11h16M8 17v2.5m8-2.5v2.5M7 14h.01M17 14h.01" />
    </>
  ),
  breakfast: (
    <>
      <path d="M4 9.5h12V14a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9.5Z" />
      <path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v3m4-3v3" />
    </>
  ),
  wifi: (
    <>
      <path d="M2.5 9a14 14 0 0 1 19 0m-16 3.5a9.5 9.5 0 0 1 13 0m-9.9 3.5a5 5 0 0 1 6.8 0" />
      <path d="M12 19.5h.01" />
    </>
  ),
  parking: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 17V8h3.2a2.6 2.6 0 0 1 0 5.2H10" />
    </>
  ),
  door: (
    <>
      <path d="M7 3h10v18H7zM5 21h14" />
      <path d="M14 12h.01" />
    </>
  ),
  "bed-double": (
    <>
      <path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" />
      <path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" />
      <path d="M12 4v6M2 18h20" />
    </>
  ),
  "bed-single": (
    <>
      <path d="M3 20v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8" />
      <path d="M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" />
      <path d="M3 18h18" />
    </>
  ),
  shower: (
    <path d="M17 21V6a3 3 0 0 0-6 0M9 8h5m-5 4h.01m3-.01h.01m3 0h.01m-6.02 4h.01m3-.01h.01m3 0h.01" />
  ),
  "hair-dryer": (
    <>
      <path d="M4 7h9a5 5 0 0 1 5 5v2H9a5 5 0 0 1-5-5V7Z" />
      <path d="m9 14 2 7h3l-1-7m4-5h3v5h-3" />
      <path d="M7 10h7" />
    </>
  ),
  towel: (
    <>
      <path d="M22 7h-2" />
      <path d="M6.5 3h11A2.5 2.5 0 0 1 20 5.5V20a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V5.5a1 1 0 0 0-5 0V17a1 1 0 0 0 1 1h4" />
      <path d="M9 7H2" />
    </>
  ),
  tv: (
    <>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </>
  ),
  telephone: (
    <>
      <path d="M20 3h-2a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2" />
      <path d="M16 4H5a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h11" />
      <path d="M12 8H6v3h6l0-3" />
      <path d="M12 14v.01m-3-.01v.01m-3-.01v.01m6 2.99v.01m-3-.01v.01m-3-.01v.01" />
    </>
  ),
  desk: (
    <>
      <path d="M.75 6.75h22.5M2.25 7.125v10.875m19.5-5.25V18M2.625 12.75h18.75" />
      <path d="M2.625 7.125h9v5.25h-9zM12.375 7.125h9v5.25h-9z" />
      <path d="M6 9.75h2.25m7.5 0H18" />
    </>
  ),
  food: (
    <>
      <path d="M6 3v7a2 2 0 0 0 4 0V3m-2 0v18m9 0V3c-2 2-3 5-3 8h3" />
    </>
  ),
  kettle: (
    <>
      <path d="M7 10h10l1 10H6l1-10Z" />
      <path d="M9 10V7a3 3 0 0 1 6 0v3m-5-6h4" />
      <path d="m7 12-3 2v3l3 1m11-7h1a3 3 0 0 1 0 6h-1" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6m0-9h.01" />
    </>
  ),
};

export function getHotelIconOption(iconName: string | null | undefined) {
  const option = hotelIconOptions.find((item) => item.value === iconName);
  if (option) return option;

  const alias = iconAliases[iconName ?? ""];
  return hotelIconOptions.find((item) => item.value === alias);
}

export default function HotelIcon({
  name,
  size = 28,
}: {
  name: string;
  size?: number;
}) {
  const option = getHotelIconOption(name);

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[option?.value ?? "info"]}
    </svg>
  );
}
