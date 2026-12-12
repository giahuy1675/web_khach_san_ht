"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { roomsPageContent } from "@/config/roomsPage";
import { siteConfig } from "@/config/site";
import { useSearchParamsSnapshot } from "@/shared/hooks/useSearchParamsSnapshot";
import { useRoomSearch } from "../hooks/useRoomSearch";
import BookingActions from "./BookingActions";
import BookingProgress from "./BookingProgress";
import BookingGuestDetailsForm, {
  type BookingGuestDetails,
} from "./BookingGuestDetailsForm";
import BookingPaymentMethods, {
  type BookingPaymentMethod,
} from "./BookingPaymentMethods";
import BookingSummary from "./BookingSummary";
import styles from "./BookingRateSelection.module.css";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

type CheckoutStep = "rate" | "details" | "payment";

function getCheckoutStep(value: string | null): CheckoutStep {
  if (value === "details" || value === "payment") return value;
  return "rate";
}

export default function BookingRateSelection() {
  const search = useSearchParamsSnapshot();
  const searchParams = useMemo(() => new URLSearchParams(search), [search]);
  const [stepState, setStepState] = useState(() => ({
    search,
    step: getCheckoutStep(searchParams.get("step")),
  }));
  if (search !== stepState.search) {
    setStepState({
      search,
      step: getCheckoutStep(new URLSearchParams(search).get("step")),
    });
  }
  const checkoutStep = stepState.step;
  const setCheckoutStep = (step: CheckoutStep) => {
    setStepState((current) => ({ ...current, step }));
  };
  const roomTypeIdValue = Number(searchParams.get("roomTypeId"));
  const roomTypeId = Number.isInteger(roomTypeIdValue) && roomTypeIdValue > 0
    ? roomTypeIdValue
    : null;
  const backParams = useMemo(() => {
    const params = new URLSearchParams(search);
    params.delete("roomTypeId");
    params.delete("step");
    return params.toString();
  }, [search]);
  const backHref = backParams
    ? `${roomsPageContent.href}?${backParams}`
    : roomsPageContent.href;
  const isDetailsStep = checkoutStep === "details";
  const isPaymentStep = checkoutStep === "payment";
  const activeStep: 0 | 1 | 2 = isPaymentStep ? 2 : isDetailsStep ? 1 : 0;
  const detailsHref = useMemo(() => {
    const params = new URLSearchParams(search);
    params.set("step", "details");
    return `${roomsPageContent.search.bookingHref}?${params.toString()}`;
  }, [search]);
  const paymentHref = useMemo(() => {
    const params = new URLSearchParams(search);
    params.set("step", "payment");
    return `${roomsPageContent.search.bookingHref}?${params.toString()}`;
  }, [search]);
  const rateParams = useMemo(() => {
    const params = new URLSearchParams(search);
    params.delete("step");
    return params.toString();
  }, [search]);
  const rateHref = rateParams
    ? `${roomsPageContent.search.bookingHref}?${rateParams}`
    : roomsPageContent.search.bookingHref;
  const [guestDetails, setGuestDetails] = useState<BookingGuestDetails>({
    fullName: "",
    email: "",
    phoneNumber: "",
    specialRequests: "",
  });
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<BookingPaymentMethod | null>(null);
  const hasRequiredGuestDetails = Boolean(
    guestDetails.fullName.trim() && guestDetails.phoneNumber.trim(),
  );
  const { searchResults, searchCriteria, isLoading, error } = useRoomSearch();
  const selectedResult = roomTypeId === null
    ? null
    : searchResults?.find((result) => result.roomTypeId === roomTypeId) ?? null;
  const { booking } = roomsPageContent;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.logo} href="/" aria-label={`${siteConfig.name} - Trang chủ`}>
          <span>{siteConfig.brandMark}</span>
          <small>{siteConfig.brandCaption}</small>
        </Link>
        <Link className={styles.signIn} href={siteConfig.login.href}>{booking.signIn}</Link>
      </header>

      <main className={styles.main}>
        <BookingProgress activeStep={activeStep} />

        <h1 className={styles.title}>
          {isPaymentStep
            ? booking.paymentTitle
            : isDetailsStep ? booking.detailsTitle : booking.title}
        </h1>

        {isLoading ? (
          <p className={styles.status} aria-live="polite">{booking.loading}</p>
        ) : error ? (
          <p className={styles.status} role="alert">{error}</p>
        ) : !searchCriteria || !selectedResult ? (
          <div className={styles.status} role="alert">
            <p>{booking.unavailable}</p>
            <Link href={backHref}>{booking.backToRooms}</Link>
          </div>
        ) : (
          <div className={styles.checkoutGrid}>
            <section
              className={styles.rateSelection}
              aria-label={isPaymentStep
                ? booking.paymentTitle
                : isDetailsStep ? booking.detailsTitle : booking.title}
            >
              {isPaymentStep ? (
                <>
                  <BookingPaymentMethods
                    selectedMethod={selectedPaymentMethod}
                    onSelect={setSelectedPaymentMethod}
                  />
                  <BookingActions
                    backHref={detailsHref}
                    backLabel={booking.backToDetails}
                    continueLabel={booking.continueToConfirmation}
                    onBack={() => setCheckoutStep("details")}
                  />
                </>
              ) : isDetailsStep ? (
                <>
                  <BookingGuestDetailsForm
                    values={guestDetails}
                    onChange={(field, value) => {
                      setGuestDetails((current) => ({ ...current, [field]: value }));
                    }}
                  />
                  <BookingActions
                    backHref={rateHref}
                    backLabel={booking.backToRate}
                    continueLabel={booking.continueToPayment}
                    continueHref={paymentHref}
                    continueDisabled={!hasRequiredGuestDetails}
                    onBack={() => setCheckoutStep("rate")}
                    onContinue={() => setCheckoutStep("payment")}
                  />
                </>
              ) : (
                <>
                  <div className={styles.rateOption} aria-current="true">
                    <span className={styles.selectedRadio} aria-hidden="true">
                      <span />
                    </span>
                    <div className={styles.rateDetails}>
                      <h2>{booking.rateTitle}</h2>
                      <p>{booking.rateDescription}</p>
                      <span>{booking.perNightLabel}: {currencyFormatter.format(selectedResult.pricePerNight)}</span>
                    </div>
                    <strong>{currencyFormatter.format(selectedResult.totalPrice)}</strong>
                  </div>

                  <BookingActions
                    backHref={backHref}
                    backLabel={booking.backToRooms}
                    continueLabel={booking.continueToDetails}
                    continueHref={detailsHref}
                    onContinue={() => setCheckoutStep("details")}
                  />
                  <p className={styles.nextStepsNotice}>{booking.detailsStepNotice}</p>
                </>
              )}
            </section>

            <div className={styles.summaryColumn}>
              <BookingSummary
                checkInDate={searchCriteria.checkInDate}
                checkOutDate={searchCriteria.checkOutDate}
                nights={selectedResult.nights}
                roomName={selectedResult.room.name}
                rooms={searchCriteria.rooms}
                adults={searchCriteria.adults}
                childCount={searchCriteria.children}
                totalPrice={selectedResult.totalPrice}
              />
            </div>
            <details className={styles.mobileTotal}>
              <summary>
                <span>
                  {booking.totalLabel}: <strong>{currencyFormatter.format(selectedResult.totalPrice)}</strong>
                </span>
                <span>{booking.viewDetailsLabel} <span aria-hidden="true">›</span></span>
              </summary>
              <div className={styles.mobileTotalDetails}>
                <p>{selectedResult.room.name} · {booking.roomOnly}</p>
                <p>
                  {booking.stayLength(selectedResult.nights)} · {currencyFormatter.format(selectedResult.pricePerNight)} {booking.perNightSuffix}
                </p>
              </div>
            </details>
          </div>
        )}
      </main>
    </div>
  );
}
