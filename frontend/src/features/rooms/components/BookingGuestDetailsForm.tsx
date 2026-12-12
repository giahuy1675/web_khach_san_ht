import { roomsPageContent } from "@/config/roomsPage";
import styles from "./BookingGuestDetailsForm.module.css";

export type BookingGuestDetails = {
  fullName: string;
  email: string;
  phoneNumber: string;
  specialRequests: string;
};

type Props = {
  values: BookingGuestDetails;
  onChange: (field: keyof BookingGuestDetails, value: string) => void;
};

export default function BookingGuestDetailsForm({ values, onChange }: Props) {
  const { booking } = roomsPageContent;

  return (
    <div className={styles.form}>
      <p className={styles.intro}>{booking.detailsIntro}</p>
      <p className={styles.requiredHint}>{booking.requiredFieldsHint}</p>

      <div className={styles.fields}>
        <label className={styles.field}>
          <span>{booking.fullNameLabel} <b aria-hidden="true">*</b></span>
          <input
            autoComplete="name"
            maxLength={200}
            name="fullName"
            required
            value={values.fullName}
            onChange={(event) => onChange("fullName", event.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>
            {booking.emailLabel} <small>{booking.optionalLabel}</small>
          </span>
          <input
            autoComplete="email"
            maxLength={256}
            name="email"
            type="email"
            value={values.email}
            onChange={(event) => onChange("email", event.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>{booking.phoneLabel} <b aria-hidden="true">*</b></span>
          <input
            autoComplete="tel"
            maxLength={30}
            name="phoneNumber"
            required
            type="tel"
            value={values.phoneNumber}
            onChange={(event) => onChange("phoneNumber", event.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>
            {booking.specialRequestsLabel} <small>{booking.optionalLabel}</small>
          </span>
          <textarea
            maxLength={1000}
            name="specialRequests"
            rows={4}
            value={values.specialRequests}
            onChange={(event) => onChange("specialRequests", event.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
