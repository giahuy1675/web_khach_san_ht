import { roomsPageContent } from "@/config/roomsPage";
import { siteConfig } from "@/config/site";
import styles from "./BookingSummary.module.css";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const weekdayLabels = [
  "Chủ nhật",
  "Thứ 2",
  "Thứ 3",
  "Thứ 4",
  "Thứ 5",
  "Thứ 6",
  "Thứ 7",
] as const;

const compactWeekdayLabels = [
  "CN",
  "Thứ 2",
  "Thứ 3",
  "Thứ 4",
  "Thứ 5",
  "Thứ 6",
  "Thứ 7",
] as const;

function formatDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const formattedDate = new Intl.DateTimeFormat("vi-VN", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  }).format(date);
  return `${weekdayLabels[date.getDay()]}, ${formattedDate}`;
}

function formatCompactDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return `${compactWeekdayLabels[date.getDay()]}, ${day} thg ${month}`;
}

type Props = {
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  roomName: string;
  rooms: number;
  adults: number;
  childCount: number;
  totalPrice: number;
};

export default function BookingSummary({
  checkInDate,
  checkOutDate,
  nights,
  roomName,
  rooms,
  adults,
  childCount,
  totalPrice,
}: Props) {
  const { booking } = roomsPageContent;

  return (
    <aside className={styles.summary} aria-label="Tóm tắt đặt phòng">
      <h2>{siteConfig.name}</h2>
      <div className={styles.compactStay}>
        <p className={styles.compactDates}>
          {formatCompactDate(checkInDate)} – {formatCompactDate(checkOutDate)}
        </p>
        <p>{booking.compactGuestSummary(rooms, adults, childCount)}</p>
      </div>
      <div className={styles.dateGrid}>
        <p>
          <span>{booking.arrivalLabel}</span>
          <strong>{formatDate(checkInDate)}</strong>
          <small>{booking.arrivalTime}</small>
        </p>
        <p>
          <span>{booking.departureLabel}</span>
          <strong>{formatDate(checkOutDate)}</strong>
          <small>{booking.departureTime}</small>
        </p>
      </div>
      <p className={styles.stayLength}>{booking.stayLength(nights)}</p>
      <div className={styles.roomSummary}>
        <h3>{roomName}</h3>
        <p>{booking.roomOnly}</p>
        <p>{booking.guestSummary(rooms, adults, childCount)}</p>
      </div>
      <div className={styles.total}>
        <span>{booking.totalLabel}</span>
        <strong>{currencyFormatter.format(totalPrice)}</strong>
      </div>
    </aside>
  );
}
