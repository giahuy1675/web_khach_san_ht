import Link from "next/link";
import styles from "./BookingActions.module.css";

type Props = {
  backHref: string;
  backLabel: string;
  continueLabel: string;
  continueHref?: string;
  continueDisabled?: boolean;
  onBack?: () => void;
  onContinue?: () => void;
};

export default function BookingActions({
  backHref,
  backLabel,
  continueLabel,
  continueHref,
  continueDisabled = false,
  onBack,
  onContinue,
}: Props) {
  function navigate(href: string, action: () => void) {
    const target = new URL(href, window.location.href);
    action();
    window.history.pushState(
      null,
      "",
      `${window.location.pathname}${target.search}${target.hash}`,
    );
    window.scrollTo(0, 0);
  }

  return (
    <div className={styles.actions}>
      {onBack ? (
        <button
          className={styles.backButton}
          type="button"
          onClick={() => navigate(backHref, onBack)}
        >
          {backLabel}
        </button>
      ) : (
        <Link className={styles.backButton} href={backHref}>
          {backLabel}
        </Link>
      )}
      {!continueDisabled && onContinue ? (
        <button
          className={styles.continueButton}
          type="button"
          onClick={() => {
            if (continueHref) {
              navigate(continueHref, onContinue);
            } else {
              onContinue();
            }
          }}
        >
          {continueLabel}
        </button>
      ) : continueHref && !continueDisabled ? (
        <Link className={styles.continueButton} href={continueHref}>
          {continueLabel}
        </Link>
      ) : (
        <button className={styles.continueButton} type="button" disabled>
          {continueLabel}
        </button>
      )}
    </div>
  );
}
