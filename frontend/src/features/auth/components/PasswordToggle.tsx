"use client";

import UseAnimations from "react-useanimations";
import visibility3 from "react-useanimations/lib/visibility3";
import { authContent } from "@/config/auth";
import styles from "./AuthForm.module.css";

export default function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <button
      className={styles.passwordToggle}
      type="button"
      aria-label={visible ? authContent.passwordHide : authContent.passwordShow}
      onClick={onToggle}
    >
      <UseAnimations animation={visibility3} size={32} active={visible} aria-hidden="true" />
    </button>
  );
}
