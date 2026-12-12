import { roomsPageContent } from "@/config/roomsPage";
import styles from "./BookingPaymentMethods.module.css";

export type BookingPaymentMethod =
  (typeof roomsPageContent.booking.paymentMethods)[number]["id"];

type Props = {
  selectedMethod: BookingPaymentMethod | null;
  onSelect: (method: BookingPaymentMethod) => void;
};

export default function BookingPaymentMethods({ selectedMethod, onSelect }: Props) {
  const { booking } = roomsPageContent;

  return (
    <section className={styles.paymentSection} aria-label={booking.paymentTitle}>
      <div className={styles.methods} role="radiogroup" aria-label={booking.paymentTitle}>
        {booking.paymentMethods.map((method) => (
          <label
            className={`${styles.method} ${selectedMethod === method.id ? styles.selected : ""}`}
            key={method.id}
          >
            <input
              className={styles.input}
              type="radio"
              name="booking-payment-method"
              value={method.id}
              checked={selectedMethod === method.id}
              onChange={() => onSelect(method.id)}
            />
            <span className={styles.radio} aria-hidden="true">
              {selectedMethod === method.id && <span className={styles.radioSelected} />}
            </span>
            <span className={styles.methodName}>{method.label}</span>
          </label>
        ))}
      </div>
      <p className={styles.notice}>{booking.paymentUnavailableNotice}</p>
    </section>
  );
}
