import type { SeasonDateRange } from "./types";

type SeasonWithOptionalRanges = {
  name: string;
  dateRanges: Array<{
    startDate?: string;
    endDate?: string;
  }>;
};

export type DateRangeOverlap = {
  firstSeasonName: string;
  secondSeasonName: string;
  startDate: string;
  endDate: string;
};

export function sortDateRanges(ranges: readonly SeasonDateRange[]): SeasonDateRange[] {
  return [...ranges].sort(
    (first, second) =>
      first.startDate.localeCompare(second.startDate)
      || first.endDate.localeCompare(second.endDate),
  );
}

export function findDateRangeOverlap(
  seasons: readonly SeasonWithOptionalRanges[],
): DateRangeOverlap | null {
  const ranges = seasons
    .flatMap((season) =>
      season.dateRanges
        .filter((range): range is { startDate: string; endDate: string } =>
          Boolean(range.startDate && range.endDate),
        )
        .map((range) => ({ ...range, seasonName: season.name })),
    )
    .sort((first, second) => first.startDate.localeCompare(second.startDate));

  if (ranges.length < 2) return null;

  let latestEndingRange = ranges[0];
  for (const range of ranges.slice(1)) {
    if (range.startDate <= latestEndingRange.endDate) {
      return {
        firstSeasonName: latestEndingRange.seasonName,
        secondSeasonName: range.seasonName,
        startDate: range.startDate,
        endDate: range.endDate < latestEndingRange.endDate
          ? range.endDate
          : latestEndingRange.endDate,
      };
    }

    if (range.endDate > latestEndingRange.endDate) latestEndingRange = range;
  }

  return null;
}
