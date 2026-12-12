"use client";

import { useEffect, useMemo, useState } from "react";
import { homeContent } from "@/config/home";
import { useSearchParamsSnapshot } from "@/shared/hooks/useSearchParamsSnapshot";
import { getRoomsFromApi, searchRoomsFromApi } from "../services/roomsService";
import type { Room, RoomSearchCriteria, RoomSearchResult } from "../types";

type UseRoomSearchResult = {
  rooms: Room[];
  searchResults: RoomSearchResult[] | null;
  searchCriteria: RoomSearchCriteria | null;
  isLoading: boolean;
  error: string | null;
};

export function useRoomSearch(): UseRoomSearchResult {
  const search = useSearchParamsSnapshot();
  const searchParams = useMemo(() => new URLSearchParams(search), [search]);
  const checkInDate = searchParams.get("checkIn") ?? "";
  const checkOutDate = searchParams.get("checkOut") ?? "";
  const adults = Number(searchParams.get("adults"));
  const children = Number(searchParams.get("children"));
  const roomsCount = Number(searchParams.get("rooms"));
  const petsIncluded = searchParams.get("petsIncluded") === "true";
  const searchCriteria = useMemo<RoomSearchCriteria | null>(() => {
    if (!checkInDate && !checkOutDate) return null;

    return {
      checkInDate,
      checkOutDate,
      adults: Number.isInteger(adults) && adults > 0 ? adults : 1,
      children: Number.isInteger(children) && children >= 0 ? children : 0,
      rooms: Number.isInteger(roomsCount) && roomsCount > 0 ? roomsCount : 1,
      petsIncluded,
    };
  }, [adults, checkInDate, checkOutDate, children, petsIncluded, roomsCount]);
  const searchKey = searchCriteria
    ? [
        searchCriteria.checkInDate,
        searchCriteria.checkOutDate,
        searchCriteria.rooms,
        searchCriteria.adults,
        searchCriteria.children,
        searchCriteria.petsIncluded,
      ].join("|")
    : "all";
  const [loadedData, setLoadedData] = useState<{
    searchKey: string;
    rooms: Room[];
    searchResults: RoomSearchResult[] | null;
  } | null>(null);
  const [failedRequest, setFailedRequest] = useState<{ searchKey: string; message: string } | null>(null);

  useEffect(() => {
    let isActive = true;
    const loadRooms = searchCriteria
      ? searchRoomsFromApi(searchCriteria).then((results) => ({
          rooms: results.map((result) => result.room),
          searchResults: results,
        }))
      : getRoomsFromApi().then((result) => ({
          rooms: result,
          searchResults: null,
        }));

    loadRooms
      .then((result) => {
        if (isActive) {
          setLoadedData({ ...result, searchKey });
          setFailedRequest(null);
        }
      })
      .catch((reason: unknown) => {
        if (isActive) {
          setFailedRequest({
            searchKey,
            message: reason instanceof Error ? reason.message : homeContent.rooms.errorMessage,
          });
        }
      });

    return () => {
      isActive = false;
    };
  }, [searchCriteria, searchKey]);

  const isLoadedForCurrentSearch = loadedData?.searchKey === searchKey;
  const failedForCurrentSearch = failedRequest?.searchKey === searchKey;

  return {
    rooms: isLoadedForCurrentSearch ? loadedData.rooms : [],
    searchResults: isLoadedForCurrentSearch ? loadedData.searchResults : null,
    searchCriteria,
    isLoading: !isLoadedForCurrentSearch && !failedForCurrentSearch,
    error: failedForCurrentSearch ? failedRequest.message : null,
  };
}
