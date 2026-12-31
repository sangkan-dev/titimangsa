import id2025 from "../../../../../data/generated/id-2025.json";
import id2026 from "../../../../../data/generated/id-2026.json";
import id2027 from "../../../../../data/generated/id-2027.json";

export interface SourceItem {
  id: string;
  title: string;
  type: string;
  url: string;
  publisher: string;
  publishedAt: string;
  official: boolean;
}

export interface HolidayItem {
  date: string;
  day: string;
  localDay: string;
  localName: string;
  name: string;
  type: "national_holiday" | "collective_leave";
  isNationalHoliday: boolean;
  isCollectiveLeave: boolean;
  sourceIds: string[];
}

export interface YearDataset {
  year: number;
  countryCode: string;
  revision: number;
  status: string;
  updatedAt: string;
  sources: SourceItem[];
  holidays: HolidayItem[];
}

export function countByType(dataset: YearDataset): {
  nationalHolidayCount: number;
  collectiveLeaveCount: number;
} {
  let nationalHolidayCount = 0;
  let collectiveLeaveCount = 0;
  for (const h of dataset.holidays) {
    if (h.type === "national_holiday") nationalHolidayCount += 1;
    else if (h.type === "collective_leave") collectiveLeaveCount += 1;
  }
  return { nationalHolidayCount, collectiveLeaveCount };
}

export const DATASETS: YearDataset[] = [
  id2025 as YearDataset,
  id2026 as YearDataset,
  id2027 as YearDataset,
];

export const AVAILABLE_YEARS = DATASETS.map((d) => d.year);
export const LATEST_YEAR = AVAILABLE_YEARS[AVAILABLE_YEARS.length - 1] ?? 2027;

export const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const WEEKDAY_SHORT_ID = [
  "Sen",
  "Sel",
  "Rab",
  "Kam",
  "Jum",
  "Sab",
  "Min",
];

export const WEEKDAY_FULL_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export const WEEKDAY_KEYS = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
] as const;

export type WeekdayKey = (typeof WEEKDAY_KEYS)[number];

export function getDatasetByYear(year: number): YearDataset | undefined {
  return DATASETS.find((d) => d.year === year);
}

export function parseUtcDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

export function formatUtcDate(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDateLongId(iso: string): string {
  const dt = parseUtcDate(iso);
  if (!dt) return iso;
  const dayName = WEEKDAY_FULL_ID[dt.getUTCDay()];
  const day = dt.getUTCDate();
  const month = MONTH_NAMES_ID[dt.getUTCMonth()];
  const year = dt.getUTCFullYear();
  return `${dayName}, ${day} ${month} ${year}`;
}

export function formatDateShortId(iso: string): string {
  const dt = parseUtcDate(iso);
  if (!dt) return iso;
  const day = dt.getUTCDate();
  const month = MONTH_NAMES_ID[dt.getUTCMonth()]?.slice(0, 3) ?? "";
  return `${day} ${month}`;
}

export interface CalendarCell {
  iso: string;
  dayNumber: number;
  inMonth: boolean;
  isWeekend: boolean;
  holidays: HolidayItem[];
}

export function buildMonthCells(
  year: number,
  monthIndex: number,
  holidayMap: Map<string, HolidayItem[]>,
): CalendarCell[] {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  // Monday-first offset (0 = Mon ... 6 = Sun)
  const startOffset = (firstDay.getUTCDay() + 6) % 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < startOffset; i += 1) {
    cells.push({
      iso: `pad-${monthIndex}-${i}`,
      dayNumber: 0,
      inMonth: false,
      isWeekend: false,
      holidays: [],
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dt = new Date(Date.UTC(year, monthIndex, day));
    const dow = dt.getUTCDay();
    const iso = formatUtcDate(dt);
    cells.push({
      iso,
      dayNumber: day,
      inMonth: true,
      isWeekend: dow === 0 || dow === 6,
      holidays: holidayMap.get(iso) ?? [],
    });
  }

  return cells;
}

export interface LongWeekendStretch {
  startDate: string;
  endDate: string;
  totalDays: number;
  holidays: HolidayItem[];
}

export function findLongWeekends(
  dataset: YearDataset,
  includeCollectiveLeave = true,
): LongWeekendStretch[] {
  const holidayMap = new Map<string, HolidayItem[]>();
  for (const h of dataset.holidays) {
    if (!includeCollectiveLeave && h.type === "collective_leave") continue;
    const list = holidayMap.get(h.date) ?? [];
    list.push(h);
    holidayMap.set(h.date, list);
  }

  const stretches: LongWeekendStretch[] = [];
  let cursor = new Date(Date.UTC(dataset.year, 0, 1));
  const endOfYear = new Date(Date.UTC(dataset.year, 11, 31));

  let currentStart: string | null = null;
  let currentEnd: string | null = null;
  let currentDays = 0;
  let currentHolidays: HolidayItem[] = [];

  const flush = () => {
    if (
      currentStart &&
      currentEnd &&
      currentDays >= 3 &&
      currentHolidays.length > 0
    ) {
      stretches.push({
        startDate: currentStart,
        endDate: currentEnd,
        totalDays: currentDays,
        holidays: [...currentHolidays],
      });
    }
    currentStart = null;
    currentEnd = null;
    currentDays = 0;
    currentHolidays = [];
  };

  while (cursor <= endOfYear) {
    const iso = formatUtcDate(cursor);
    const dow = cursor.getUTCDay();
    const isOff = dow === 0 || dow === 6 || holidayMap.has(iso);

    if (isOff) {
      if (!currentStart) currentStart = iso;
      currentEnd = iso;
      currentDays += 1;
      const hs = holidayMap.get(iso);
      if (hs) currentHolidays.push(...hs);
    } else {
      flush();
    }

    cursor = new Date(cursor.getTime() + 86_400_000);
  }
  flush();

  return stretches;
}

export function isDateWorkday(
  iso: string,
  options: { includeCollectiveLeave: boolean; weekend: WeekdayKey[] },
): {
  valid: boolean;
  available: boolean;
  isWeekend: boolean;
  isHoliday: boolean;
  isWorkday: boolean;
  holidays: HolidayItem[];
} {
  const dt = parseUtcDate(iso);
  if (!dt) {
    return {
      valid: false,
      available: false,
      isWeekend: false,
      isHoliday: false,
      isWorkday: false,
      holidays: [],
    };
  }
  const dataset = getDatasetByYear(dt.getUTCFullYear());
  if (!dataset) {
    return {
      valid: true,
      available: false,
      isWeekend: false,
      isHoliday: false,
      isWorkday: false,
      holidays: [],
    };
  }
  const dayKey = WEEKDAY_KEYS[dt.getUTCDay()];
  const isWeekend = options.weekend.includes(dayKey);
  const holidays = dataset.holidays.filter((h) => {
    if (h.date !== iso) return false;
    if (!options.includeCollectiveLeave && h.type === "collective_leave") {
      return false;
    }
    return true;
  });
  const isHoliday = holidays.length > 0;
  return {
    valid: true,
    available: true,
    isWeekend,
    isHoliday,
    isWorkday: !isWeekend && !isHoliday,
    holidays,
  };
}

export function calcAddWorkdays(
  startIso: string,
  days: number,
  options: { includeCollectiveLeave: boolean; weekend: WeekdayKey[] },
): { resultDate?: string; error?: string } {
  const start = parseUtcDate(startIso);
  if (!start) return { error: "Format tanggal harus YYYY-MM-DD." };
  if (!Number.isInteger(days) || days < 1 || days > 365) {
    return { error: "Jumlah hari kerja harus antara 1 sampai 365." };
  }

  let cursor = start;
  let remaining = days;

  while (remaining > 0) {
    cursor = new Date(cursor.getTime() + 86_400_000);
    const iso = formatUtcDate(cursor);
    const check = isDateWorkday(iso, options);
    if (!check.available) {
      return {
        error: `Dataset tahun ${cursor.getUTCFullYear()} belum tersedia (tersedia: ${AVAILABLE_YEARS.join(", ")}).`,
      };
    }
    if (check.isWorkday) {
      remaining -= 1;
    }
  }

  return { resultDate: formatUtcDate(cursor) };
}

export function calcDiffWorkdays(
  startIso: string,
  endIso: string,
  options: {
    includeCollectiveLeave: boolean;
    weekend: WeekdayKey[];
    inclusive: boolean;
  },
): {
  workdayCount?: number;
  holidayCount?: number;
  weekendCount?: number;
  totalDays?: number;
  error?: string;
} {
  const start = parseUtcDate(startIso);
  const end = parseUtcDate(endIso);
  if (!start || !end) return { error: "Format tanggal harus YYYY-MM-DD." };
  if (start > end) {
    return {
      error: "Tanggal mulai tidak boleh lebih besar dari tanggal akhir.",
    };
  }

  let cursor = start;
  let workdayCount = 0;
  let holidayCount = 0;
  let weekendCount = 0;
  let totalDays = 0;

  while (options.inclusive ? cursor <= end : cursor < end) {
    const iso = formatUtcDate(cursor);
    const check = isDateWorkday(iso, options);
    if (!check.available) {
      return {
        error: `Dataset tahun ${cursor.getUTCFullYear()} belum tersedia (tersedia: ${AVAILABLE_YEARS.join(", ")}).`,
      };
    }
    totalDays += 1;
    if (check.isWeekend) weekendCount += 1;
    if (check.isHoliday) holidayCount += 1;
    if (check.isWorkday) workdayCount += 1;

    cursor = new Date(cursor.getTime() + 86_400_000);
  }

  return { workdayCount, holidayCount, weekendCount, totalDays };
}
