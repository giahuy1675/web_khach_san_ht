import { authContent } from "@/config/auth";
import styles from "./AuthForm.module.css";
import NationalitySelect from "./NationalitySelect";

export type RegistrationProfileValues = {
  firstName: string;
  lastName: string;
  nationality: string;
  otherNationality: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
};

type RegistrationProfileFieldsProps = {
  values: RegistrationProfileValues;
  onChange: (field: keyof RegistrationProfileValues, value: string) => void;
};

export default function RegistrationProfileFields({
  values,
  onChange,
}: RegistrationProfileFieldsProps) {
  return (
    <>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="register-nationality">
          {authContent.register.nationalityLabel}
        </label>
        <NationalitySelect
          value={values.nationality}
          onChange={(value) => onChange("nationality", value)}
        />
        {values.nationality === "other" && (
          <input
            className={styles.input}
            type="text"
            name="otherNationality"
            aria-label={authContent.register.otherNationalityLabel}
            placeholder={authContent.register.otherNationalityPlaceholder}
            value={values.otherNationality}
            onChange={(event) => onChange("otherNationality", event.target.value)}
            maxLength={100}
            required
          />
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="register-first-name">
          {authContent.register.firstNameLabel}
        </label>
        <input
          className={styles.input}
          id="register-first-name"
          type="text"
          name="given-name"
          autoComplete="given-name"
          placeholder={authContent.register.firstNamePlaceholder}
          value={values.firstName}
          onChange={(event) => onChange("firstName", event.target.value)}
          maxLength={100}
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="register-last-name">
          {authContent.register.lastNameLabel}
        </label>
        <input
          className={styles.input}
          id="register-last-name"
          type="text"
          name="family-name"
          autoComplete="family-name"
          placeholder={authContent.register.lastNamePlaceholder}
          value={values.lastName}
          onChange={(event) => onChange("lastName", event.target.value)}
          maxLength={100}
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="register-email">
          {authContent.register.emailLabel}
        </label>
        <input
          className={styles.input}
          id="register-email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder={authContent.register.emailPlaceholder}
          value={values.email}
          onChange={(event) => onChange("email", event.target.value)}
          maxLength={256}
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="register-phone">
          {authContent.register.phoneLabel}
        </label>
        <input
          className={styles.input}
          id="register-phone"
          type="tel"
          name="tel"
          autoComplete="tel"
          placeholder={authContent.register.phonePlaceholder}
          value={values.phoneNumber}
          onChange={(event) => onChange("phoneNumber", event.target.value)}
          maxLength={30}
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="register-date-of-birth">
          {authContent.register.dateOfBirthLabel}
        </label>
        <input
          className={`${styles.input} ${styles.dateInput}`}
          id="register-date-of-birth"
          type="date"
          name="bday"
          autoComplete="bday"
          value={values.dateOfBirth}
          onChange={(event) => onChange("dateOfBirth", event.target.value)}
        />
        <span className={styles.hint}>{authContent.register.dateOfBirthHint}</span>
      </div>
    </>
  );
}
