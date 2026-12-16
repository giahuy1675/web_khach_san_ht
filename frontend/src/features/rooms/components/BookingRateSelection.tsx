"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { roomsPageContent } from "@/config/roomsPage";
import { siteConfig } from "@/config/site";
import { useSearchParamsSnapshot } from "@/shared/hooks/useSearchParamsSnapshot";
import { ApiError, getApiErrorMessage } from "@/shared/lib/apiClient";
import { getAuthSessionToken } from "@/shared/lib/authSession";
import { useRoomSearch } from "../hooks/useRoomSearch";
import {
  createCustomerBooking,
  type CustomerBookingResult,
} from "../services/roomsService";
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

type CheckoutStep = "rate" | "details" | "payment" | "confirmation";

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
  const isConfirmationStep = checkoutStep === "confirmation";
  const activeStep: 0 | 1 | 2 | 3 = isConfirmationStep
    ? 3
    : isPaymentStep
      ? 2
      : isDetailsStep
        ? 1
        : 0;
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
  const [guestDetails, setGuestDetails] = useState<BookingGuestDetails>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.sessionStorage.getItem("booking_guest_details");
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<BookingGuestDetails>;
          return {
            fullName: typeof parsed.fullName === "string" ? parsed.fullName : "",
            email: typeof parsed.email === "string" ? parsed.email : "",
            phoneNumber: typeof parsed.phoneNumber === "string" ? parsed.phoneNumber : "",
            specialRequests: typeof parsed.specialRequests === "string" ? parsed.specialRequests : "",
          };
        }
      } catch {
        // Ignore invalid sessionStorage data
      }
    }
    return {
      fullName: "",
      email: "",
      phoneNumber: "",
      specialRequests: "",
    };
  });

  function updateGuestDetails(field: keyof BookingGuestDetails, value: string) {
    setGuestDetails((current) => {
      const next = { ...current, [field]: value };
      if (typeof window !== "undefined") {
        try {
          window.sessionStorage.setItem("booking_guest_details", JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
      }
      return next;
    });
  }
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<BookingPaymentMethod | null>("cash");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<CustomerBookingResult | null>(null);
  const hasRequiredGuestDetails = Boolean(
    guestDetails.fullName.trim() && guestDetails.phoneNumber.trim(),
  );
  const { searchResults, searchCriteria, isLoading, error } = useRoomSearch();
  const selectedResult = roomTypeId === null
    ? null
    : searchResults?.find((result) => result.roomTypeId === roomTypeId) ?? null;
  const { booking } = roomsPageContent;

  async function handleConfirmBooking() {
    if (!searchCriteria || !selectedResult || isSubmitting) return;

    if (!hasRequiredGuestDetails) {
      setSubmitError("Thiếu họ tên hoặc số điện thoại. Vui lòng quay lại Bước 2 để điền thông tin.");
      return;
    }

    const token = getAuthSessionToken();

    setIsSubmitting(true);
    setSubmitError(null);
    setRequiresSignIn(false);

    try {
      const paymentLabel =
        booking.paymentMethods.find((m) => m.id === selectedPaymentMethod)?.label ?? "";
      const specialRequestsText = [
        guestDetails.specialRequests.trim(),
        paymentLabel ? `Phương thức thanh toán dự kiến: ${paymentLabel}` : "",
      ]
        .filter(Boolean)
        .join(" | ");

      const created = await createCustomerBooking(token, {
        roomTypeId: selectedResult.roomTypeId,
        checkInDate: searchCriteria.checkInDate,
        checkOutDate: searchCriteria.checkOutDate,
        adults: searchCriteria.adults,
        children: searchCriteria.children,
        petsIncluded: searchCriteria.petsIncluded,
        guestFullName: guestDetails.fullName.trim(),
        guestPhoneNumber: guestDetails.phoneNumber.trim(),
        guestEmail: guestDetails.email.trim() || null,
        specialRequests: specialRequestsText || null,
      });

      setConfirmedBooking(created);
      setCheckoutStep("confirmation");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setRequiresSignIn(true);
        setSubmitError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để hoàn tất đặt phòng.");
      } else {
        setSubmitError(
          err instanceof ApiError
            ? getApiErrorMessage(err)
            : "Không thể hoàn tất đặt phòng. Vui lòng thử lại.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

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
          {isConfirmationStep
            ? "Xác nhận đặt phòng"
            : isPaymentStep
              ? booking.paymentTitle
              : isDetailsStep
                ? booking.detailsTitle
                : booking.title}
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
              {isConfirmationStep && confirmedBooking ? (
                <div className={styles.rateOption} style={{ display: "block" }}>
                  <h2 style={{ marginBottom: 8 }}>Đặt phòng thành công</h2>
                  <p style={{ marginBottom: 12 }}>
                    Mã đặt phòng của bạn: <strong>{confirmedBooking.bookingCode}</strong>
                  </p>
                  <p style={{ marginBottom: 6 }}>
                    Khách hàng: <strong>{confirmedBooking.guestName}</strong> ({confirmedBooking.guestPhoneNumber})
                  </p>
                  <p style={{ marginBottom: 6 }}>
                    Tổng tiền: <strong>{currencyFormatter.format(confirmedBooking.totalAmount)}</strong>
                  </p>
                  {confirmedBooking.kiotVietOrderCode ? (
                    <p style={{ marginBottom: 12 }}>
                      Đã đồng bộ sang KiotViet (Mã: <strong>{confirmedBooking.kiotVietOrderCode}</strong>)
                    </p>
                  ) : null}
                  <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
                    <Link href={backHref} style={{ textDecoration: "underline" }}>
                      {booking.backToRooms}
                    </Link>
                    <Link href="/" style={{ textDecoration: "underline" }}>
                      Về trang chủ
                    </Link>
                  </div>
                </div>
              ) : isPaymentStep ? (
                <>
                  <BookingPaymentMethods
                    selectedMethod={selectedPaymentMethod}
                    onSelect={(method) => {
                      setSelectedPaymentMethod(method);
                      setSubmitError(null);
                    }}
                  />
                  {submitError ? (
                    <p className={styles.status} role="alert" style={{ marginTop: 12 }}>
                      {submitError}{" "}
                      {requiresSignIn ? (
                        <Link href={siteConfig.login.href} style={{ textDecoration: "underline" }}>
                          {booking.signIn}
                        </Link>
                      ) : null}
                    </p>
                  ) : null}
                  <BookingActions
                    backHref={detailsHref}
                    backLabel={booking.backToDetails}
                    continueLabel={isSubmitting ? "Đang xác nhận..." : booking.continueToConfirmation}
                    continueDisabled={isSubmitting || !selectedPaymentMethod}
                    onBack={() => setCheckoutStep("details")}
                    onContinue={() => void handleConfirmBooking()}
                  />
                </>
              ) : isDetailsStep ? (
                <>
                  <BookingGuestDetailsForm
                    values={guestDetails}
                    onChange={updateGuestDetails}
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
