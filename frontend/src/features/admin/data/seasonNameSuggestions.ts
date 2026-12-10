import type { SeasonDateRange } from "../types";

export const seasonNameSuggestions = [
  { value: "Ngày thường" },
  { value: "Tết Dương lịch" },
  { value: "Tết Nguyên đán" },
  { value: "Giỗ Tổ Hùng Vương" },
  { value: "Lễ 30/4 - 1/5" },
  { value: "Quốc khánh 2/9" },
  { value: "Noel" },
];

const seasonDateRanges: Record<string, [string, string] | null> = {
  "Ngày thường": ["01-01", "12-31"],
  "Tết Dương lịch": ["01-01", "01-03"],
  "Tết Nguyên đán": ["02-05", "02-10"],
  "Giỗ Tổ Hùng Vương": null,
  "Lễ 30/4 - 1/5": ["04-30", "05-02"],
  "Quốc khánh 2/9": ["09-02", "09-05"],
  Noel: ["12-24", "12-25"],
};

export function getSeasonDateRanges(name: string, year: number): SeasonDateRange[] {
  const range = seasonDateRanges[name];
  if (!range) return [];

  const yearText = String(year).padStart(4, "0");
  return [{
    startDate: `${yearText}-${range[0]}`,
    endDate: `${yearText}-${range[1]}`,
  }];
}
