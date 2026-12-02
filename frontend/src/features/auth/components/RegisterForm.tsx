"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authContent } from "@/config/auth";
import { ApiError } from "@/shared/lib/apiClient";
import useAppNotification from "@/shared/hooks/useAppNotification";
import { getAuthErrorMessage, registerCustomer } from "../services/authService";
import RegistrationProfileFields, { type RegistrationProfileValues } from "./RegistrationProfileFields";
import styles from "./AuthForm.module.css";

const initialProfile: RegistrationProfileValues = {
  firstName: "",
  lastName: "",
  nationality: "",
  otherNationality: "",
  email: "",
  phoneNumber: "",
  dateOfBirth: "",
};

function getTodayDateValue(): string {
  const today = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return today.toISOString().slice(0, 10);
}

export default function RegisterForm() {
  const notification = useAppNotification();
  const [profile, setProfile] = useState(initialProfile);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);

  function updateProfile(field: keyof RegistrationProfileValues, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage(authContent.passwordMismatch);
      return;
    }

    if (profile.dateOfBirth && profile.dateOfBirth > getTodayDateValue()) {
      setErrorMessage(authContent.register.futureDateError);
      return;
    }

    const nationality = profile.nationality === "other"
      ? profile.otherNationality.trim()
      : profile.nationality;
    if (!nationality) {
      setErrorMessage(authContent.register.nationalityRequiredError);
      return;
    }

    setIsSubmitting(true);

    try {
      await registerCustomer({
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        nationality,
        email: profile.email.trim(),
        phoneNumber: profile.phoneNumber.trim(),
        dateOfBirth: profile.dateOfBirth || null,
        password,
      });
      setIsRegistered(true);
    } catch (error) {
      notification.error(
        error instanceof ApiError
          ? getAuthErrorMessage(error, "register")
          : authContent.genericError,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <h1 className={`${styles.title} ${styles.registrationTitle}`}>{authContent.register.title}</h1>

      {isRegistered ? (
        <div className={styles.successPanel} role="status">
          <h2>{authContent.register.successTitle}</h2>
          <p>{authContent.register.successMessage}</p>
          <Link className={styles.textLink} href="/dang-nhap">
            {authContent.register.successLink}
          </Link>
        </div>
      ) : (
        <>
          <p className={`${styles.switchPrompt} ${styles.registrationPrompt}`}>
            {authContent.register.loginPrompt}
            <Link className={styles.textLink} href="/dang-nhap">{authContent.register.loginLink}</Link>
          </p>

          <form className={`${styles.form} ${styles.registrationForm}`} onSubmit={handleSubmit}>
            <RegistrationProfileFields values={profile} onChange={updateProfile} />

            <div className={styles.field}>
              <label className={styles.label} htmlFor="register-password">
                {authContent.register.passwordLabel}
              </label>
              <span className={styles.passwordWrap}>
                <input
                  className={styles.passwordInput}
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  name="new-password"
                  autoComplete="new-password"
                  placeholder={authContent.register.passwordPlaceholder}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={12}
                  pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{12,}"
                  required
                />
                <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((value) => !value)} />
              </span>
              <span className={styles.hint}>{authContent.register.passwordHint}</span>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="register-confirm-password">
                {authContent.register.confirmPasswordLabel}
              </label>
              <span className={styles.passwordWrap}>
                <input
                  className={styles.passwordInput}
                  id="register-confirm-password"
                  type={showPassword ? "text" : "password"}
                  name="confirm-password"
                  autoComplete="new-password"
                  placeholder={authContent.register.confirmPasswordPlaceholder}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={12}
                  required
                />
                <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((value) => !value)} />
              </span>
            </div>

            {errorMessage && (
              <p className={`${styles.feedback} ${styles.error}`} role="alert">
                {errorMessage}
              </p>
            )}

            <button className={styles.submit} type="submit" disabled={isSubmitting}>
              {isSubmitting ? authContent.register.submittingLabel : authContent.register.submitLabel}
            </button>
          </form>
        </>
      )}
    </>
  );
}

function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <button
      className={styles.passwordToggle}
      type="button"
      aria-label={visible ? authContent.passwordHide : authContent.passwordShow}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2.5 12s3.4-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.4 6.5-9.5 6.5S2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.7" />
      </svg>
    </button>
  );
}
