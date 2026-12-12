"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { bookingSearchConfig } from "@/config/bookingSearch";
import { siteConfig } from "@/config/site";
import { useSearchParamsSnapshot } from "@/shared/hooks/useSearchParamsSnapshot";
import type {
  BookingDateRange,
  BookingPopoverKind,
  DiscountCategory,
  GuestSelection,
  PopoverAnchor,
} from "../types";
import useAnimatedBookingPin from "../hooks/useAnimatedBookingPin";
import BookingPopover from "./BookingPopover";
import BookingSearchFields from "./BookingSearchFields";
import styles from "./BookingSearchBar.module.css";

const popupDimensions: Record<BookingPopoverKind, { width: number; height: number }> = {
  dates: { width: 870, height: 510 },
  guests: { width: 326, height: 430 },
  discount: { width: 312, height: 220 },
};

function readGuestCount(value: string | null, fallback: number, allowZero = false) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && (allowZero ? parsed >= 0 : parsed > 0) ? parsed : fallback;
}

export default function BookingSearchBar({ floatingOnly = false }: { floatingOnly?: boolean }) {
  const router = useRouter();
  const search = useSearchParamsSnapshot();
  const searchParams = useMemo(() => new URLSearchParams(search), [search]);
  const [activePopover, setActivePopover] = useState<BookingPopoverKind | null>(null);
  const [popoverAnchor, setPopoverAnchor] = useState<PopoverAnchor | null>(null);
  const [dateRange, setDateRange] = useState<BookingDateRange>({
    checkIn: null,
    checkOut: null,
  });
  const [guests, setGuests] = useState<GuestSelection>({
    rooms: 1,
    adults: 2,
    children: 0,
    petsIncluded: false,
  });
  const [discountCategory, setDiscountCategory] = useState<DiscountCategory>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [dateRangeEdited, setDateRangeEdited] = useState(false);
  const [guestsEdited, setGuestsEdited] = useState(false);
  const [discountEdited, setDiscountEdited] = useState(false);
  const { isPinned, slotHeight, slotRef, formRef } = useAnimatedBookingPin(!floatingOnly);

  const queryDateRange = {
    checkIn: searchParams.get("checkIn"),
    checkOut: searchParams.get("checkOut"),
  };
  const activeDateRange = dateRangeEdited
    ? dateRange
    : queryDateRange.checkIn || queryDateRange.checkOut
      ? queryDateRange
      : dateRange;
  const hasGuestQuery = ["rooms", "adults", "children", "petsIncluded"]
    .some((key) => searchParams.has(key));
  const queryGuests: GuestSelection = {
    rooms: readGuestCount(searchParams.get("rooms"), 1),
    adults: readGuestCount(searchParams.get("adults"), 2),
    children: readGuestCount(searchParams.get("children"), 0, true),
    petsIncluded: searchParams.get("petsIncluded") === "true",
  };
  const activeGuests = guestsEdited || !hasGuestQuery ? guests : queryGuests;
  const queryDiscount = searchParams.get("discountCategory");
  const activeDiscountCategory = discountEdited
    ? discountCategory
    : queryDiscount === "promotion" || queryDiscount === "company"
      ? queryDiscount
      : discountCategory;

  // Trên điện thoại form mở dạng toàn màn hình: khóa cuộn nền, Esc để đóng.
  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen]);

  // Hiển thị nút Back to Top khi cuộn xuống quá 400px.
  useEffect(() => {
    const THRESHOLD = 400;
    let frame = 0;
    const handleScroll = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          setShowBackToTop(window.scrollY > THRESHOLD);
        });
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const closePopover = useCallback(() => {
    setActivePopover(null);
    setPopoverAnchor(null);
  }, []);

  const openPopover = useCallback(
    (type: BookingPopoverKind, trigger: HTMLButtonElement) => {
      if (activePopover === type) {
        closePopover();
        return;
      }

      const bounds = trigger.getBoundingClientRect();
      const dimensions = popupDimensions[type];
      const width = Math.min(dimensions.width, window.innerWidth - 32);
      const left =
        type === "dates"
          ? (window.innerWidth - width) / 2
          : Math.min(Math.max(16, bounds.left), window.innerWidth - width - 16);
      let top = bounds.bottom + 1;

      if (top + dimensions.height > window.innerHeight - 16) {
        top = Math.max(16, bounds.top - dimensions.height - 1);
      }

      setPopoverAnchor({ left, top, width });
      setActivePopover(type);
    },
    [activePopover, closePopover],
  );

  const updateDateRange = useCallback((nextRange: BookingDateRange) => {
    setDateRange(nextRange);
    setDateRangeEdited(true);
    setSearchError(null);
  }, []);

  const updateGuests = useCallback((nextGuests: GuestSelection) => {
    setGuests(nextGuests);
    setGuestsEdited(true);
  }, []);

  const updateDiscountCategory = useCallback((category: DiscountCategory) => {
    setDiscountCategory(category);
    setDiscountEdited(true);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, []);

  const handleSearchClick = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth <= 900) {
      setIsModalOpen(true);
    } else if (floatingOnly) {
      router.push("/#booking-search");
    } else {
      slotRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [floatingOnly, router, slotRef]);

  const slotStyle = isPinned && slotHeight !== null ? { height: slotHeight } : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (
      !activeDateRange.checkIn
      || !activeDateRange.checkOut
      || activeDateRange.checkOut <= activeDateRange.checkIn
    ) {
      event.preventDefault();
      setSearchError(bookingSearchConfig.dateValidationMessage);
      return;
    }

    setSearchError(null);
    setIsModalOpen(false);
  }

  return (
    <div className={floatingOnly ? styles.floatingOnly : undefined}>
      <div
        id={floatingOnly ? undefined : "booking-search"}
        ref={slotRef}
        className={`${styles.searchSlot} ${activePopover ? styles.popoverOpen : ""}`}
        style={slotStyle}
      >
        <form
          ref={formRef}
          className={[
            styles.searchForm,
            isPinned ? styles.pinned : "",
            isModalOpen ? styles.modalOpen : "",
            activePopover ? styles.popoverOpen : "",
          ]
            .filter(Boolean)
            .join(" ")}
          action={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/phong`}
          method="get"
          role="search"
          onSubmit={handleSubmit}
        >
          <div className={styles.modalHeader}>
            <h2>{bookingSearchConfig.modal.title}</h2>
            <button
              className={styles.modalClose}
              type="button"
              aria-label={bookingSearchConfig.modal.closeLabel}
              onClick={() => setIsModalOpen(false)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m5 5 14 14M19 5 5 19" />
              </svg>
            </button>
          </div>
          <BookingSearchFields
            dateRange={activeDateRange}
            guests={activeGuests}
            discountCategory={activeDiscountCategory}
            activePopover={activePopover}
            onOpenPopover={openPopover}
          />
          <button className={styles.searchButton} type="submit">
            {isPinned && !isModalOpen
              ? bookingSearchConfig.editLabel
              : bookingSearchConfig.searchLabel}
          </button>
          {searchError ? <p className={styles.searchError} role="alert">{searchError}</p> : null}
        </form>
      </div>

      <aside
        className={`${styles.floatingActions} ${isModalOpen ? styles.floatingActionsHidden : ""}`}
        aria-label="Tiện ích nhanh"
      >
        {/* Nút Gọi Hotline */}
        <a
          href={`tel:${siteConfig.footer.phone.replace(/\s+/g, "")}`}
          className={`${styles.fabButton} ${styles.callFab}`}
          aria-label={`Gọi hotline ${siteConfig.footer.phone}`}
          title={`Gọi hotline: ${siteConfig.footer.phone}`}
        >
          <svg
            viewBox="0 0 24 24"
            className={styles.fabIcon}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            <path d="M14.05 2a9 9 0 0 1 8 7.94" />
            <path d="M14.05 6A5 5 0 0 1 18 10" />
          </svg>
        </a>

        {/* Nút Tìm kiếm (thay cho nút tìm kiếm bự ở màn điện thoại) */}
        <button
          type="button"
          className={`${styles.fabButton} ${styles.searchFab}`}
          aria-haspopup="dialog"
          aria-label={bookingSearchConfig.modal.openLabel}
          title={bookingSearchConfig.modal.openLabel}
          onClick={handleSearchClick}
        >
          <svg
            viewBox="0 0 24 24"
            className={styles.fabIcon}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m16.5 16.5 4.5 4.5" />
          </svg>
        </button>

        {/* Nút Back to top */}
        <button
          type="button"
          className={[
            styles.fabButton,
            styles.backToTopFab,
            showBackToTop ? "" : styles.backToTopHidden,
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={scrollToTop}
          aria-label="Cuộn lên đầu trang"
          title="Về đầu trang"
        >
          <span className={styles.backToTopText}>
            <span>BACK</span>
            <span>TO</span>
            <span>TOP</span>
          </span>
        </button>
      </aside>

      {activePopover && popoverAnchor && (
        <BookingPopover
          type={activePopover}
          anchor={popoverAnchor}
          dateRange={activeDateRange}
          onDateRangeChange={updateDateRange}
          onDateComplete={closePopover}
          guests={activeGuests}
          onGuestsChange={updateGuests}
          discountCategory={activeDiscountCategory}
          onDiscountCategoryChange={updateDiscountCategory}
          onClose={closePopover}
          onCloseAll={() => {
            closePopover();
            setIsModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
