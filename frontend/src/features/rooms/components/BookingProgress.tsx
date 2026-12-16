import { roomsPageContent } from "@/config/roomsPage";
import styles from "./BookingProgress.module.css";

type Props = {
  activeStep: 0 | 1 | 2 | 3;
};

export default function BookingProgress({ activeStep }: Props) {
  const { steps } = roomsPageContent.booking;

  return (
    <nav className={styles.progress} aria-label="Tiến trình đặt phòng">
      <div className={styles.track}>
        <span
          style={{
            width:
              activeStep === 3
                ? "100%"
                : activeStep === 2
                  ? "75%"
                  : activeStep === 1
                    ? "37.5%"
                    : "12.5%",
          }}
        />
      </div>
      <ol>
        {steps.map((step, index) => (
          <li
            key={step}
            aria-current={index === activeStep ? "step" : undefined}
            aria-label={`${index + 1}. ${step}`}
            className={
              index === activeStep
                ? styles.activeStep
                : index < activeStep ? styles.completedStep : ""
            }
          >
            <span className={styles.stepNumber}>{index + 1}.</span>
            <span className={styles.stepLabel}>{step}</span>
            {index < steps.length - 1 && (
              <span className={styles.separator} aria-hidden="true">›</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
