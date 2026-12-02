"use client";

import { useEffect, useMemo, useState } from "react";
import type { BookingDateRange, BookingStatus, StaffBookingsQuery } from "../types";

export default function useBookingFilters() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus>();
  const [checkInRange, setCheckInRange] = useState<BookingDateRange>(null);
  const [checkOutRange, setCheckOutRange] = useState<BookingDateRange>(null);
  const [datePickerKey, setDatePickerKey] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const query = useMemo<StaffBookingsQuery>(() => ({
    search: search || undefined,
    status: statusFilter,
    checkInFrom: checkInRange?.[0] || undefined,
    checkInTo: checkInRange?.[1] || undefined,
    checkOutFrom: checkOutRange?.[0] || undefined,
    checkOutTo: checkOutRange?.[1] || undefined,
    pageNumber,
    pageSize,
  }), [checkInRange, checkOutRange, pageNumber, pageSize, search, statusFilter]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPageNumber(1);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setStatusFilter(undefined);
    setCheckInRange(null);
    setCheckOutRange(null);
    setDatePickerKey((key) => key + 1);
    setPageNumber(1);
  }

  function updateStatusFilter(status?: BookingStatus) {
    setStatusFilter(status);
    setPageNumber(1);
  }

  function updateCheckInRange(range: BookingDateRange) {
    setCheckInRange(range);
    setPageNumber(1);
  }

  function updateCheckOutRange(range: BookingDateRange) {
    setCheckOutRange(range);
    setPageNumber(1);
  }

  function updatePage(page: number, nextPageSize: number) {
    setPageNumber(page);
    setPageSize(nextPageSize);
  }

  return {
    query,
    searchInput,
    statusFilter,
    datePickerKey,
    pageNumber,
    pageSize,
    setSearchInput,
    clearFilters,
    updateStatusFilter,
    updateCheckInRange,
    updateCheckOutRange,
    updatePage,
  };
}
