"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authContent } from "@/config/auth";
import { siteConfig } from "@/config/site";
import { ApiError } from "@/shared/lib/apiClient";
import { getCurrentUser } from "@/shared/services/currentUserService";
import { getAuthErrorMessage, loginCustomer, saveAuthSession } from "../services/authService";
import styles from "./AuthForm.module.css";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const session = await loginCustomer(email.trim(), password);
      const currentUser = await getCurrentUser(session.accessToken);
      saveAuthSession(session);
      setSuccessMessage(authContent.login.successLabel);
      router.replace(
        currentUser.roles.includes("Administrator") ? "/admin" : "/",
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(getAuthErrorMessage(error, "login"));
      } else {
        setErrorMessage(authContent.genericError);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <h1 className={styles.title}>{authContent.login.title}</h1>
      <p className={styles.switchPrompt}>
        {authContent.login.registerPrompt}
        <Link className={styles.textLink} href="/dang-ky">{authContent.login.registerLink}</Link>
      </p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="login-email">{authContent.login.emailLabel}</label>
          <input
            className={styles.input}
            id="login-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder={authContent.login.emailPlaceholder}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="login-password">{authContent.login.passwordLabel}</label>
          <span className={styles.passwordWrap}>
            <input
              className={styles.passwordInput}
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              placeholder={authContent.login.passwordPlaceholder}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              className={styles.passwordToggle}
              type="button"
              aria-label={showPassword ? authContent.passwordHide : authContent.passwordShow}
              onClick={() => setShowPassword((current) => !current)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2.5 12s3.4-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.4 6.5-9.5 6.5S2.5 12 2.5 12Z" />
                <circle cx="12" cy="12" r="2.7" />
              </svg>
            </button>
          </span>
        </div>

        <div className={styles.supportRow}>
          <a
            className={styles.supportLink}
            href={`mailto:${siteConfig.footer.email}?subject=${encodeURIComponent(authContent.login.supportSubject)}`}
          >
            {authContent.login.supportLabel}
          </a>
        </div>

        {errorMessage && (
          <p className={`${styles.feedback} ${styles.error}`} role="alert">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p className={`${styles.feedback} ${styles.success}`} role="status">
            {successMessage}
          </p>
        )}

        <button className={styles.submit} type="submit" disabled={isSubmitting}>
          {isSubmitting ? authContent.login.submittingLabel : authContent.login.submitLabel}
        </button>
      </form>
    </>
  );
}
