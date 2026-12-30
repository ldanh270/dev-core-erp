import type { IHolidayType } from "@/config/entities/attendance.config"
import { i18n } from "@/i18n"

type VietnamHolidayKey =
  | "newYear"
  | "reunificationDay"
  | "laborDay"
  | "nationalDay"
  | "lunarNewYearHoliday"
  | "lunarNewYearDay1"
  | "lunarNewYearDay2"
  | "lunarNewYearDay3"
  | "hungKingsDay"

const VIETNAM_FIXED_HOLIDAYS: readonly { monthDay: string; key: VietnamHolidayKey }[] = [
  { monthDay: "01-01", key: "newYear" },
  { monthDay: "04-30", key: "reunificationDay" },
  { monthDay: "05-01", key: "laborDay" },
  { monthDay: "09-02", key: "nationalDay" },
] as const

const VIETNAM_LUNAR_HOLIDAYS_BY_YEAR = new Map<
  number,
  readonly { date: string; key: VietnamHolidayKey }[]
>([
  [
    2026,
    [
      { date: "2026-02-16", key: "lunarNewYearHoliday" },
      { date: "2026-02-17", key: "lunarNewYearDay1" },
      { date: "2026-02-18", key: "lunarNewYearDay2" },
      { date: "2026-02-19", key: "lunarNewYearDay3" },
      { date: "2026-02-20", key: "lunarNewYearHoliday" },
      { date: "2026-04-26", key: "hungKingsDay" },
    ],
  ],
])

function getVietnamHolidayName(key: VietnamHolidayKey): string {
  switch (key) {
    case "newYear":
      return i18n.t("attendance:holidaysShifts.holidays.vietnam.newYear")
    case "reunificationDay":
      return i18n.t("attendance:holidaysShifts.holidays.vietnam.reunificationDay")
    case "laborDay":
      return i18n.t("attendance:holidaysShifts.holidays.vietnam.laborDay")
    case "nationalDay":
      return i18n.t("attendance:holidaysShifts.holidays.vietnam.nationalDay")
    case "lunarNewYearHoliday":
      return i18n.t("attendance:holidaysShifts.holidays.vietnam.lunarNewYearHoliday")
    case "lunarNewYearDay1":
      return i18n.t("attendance:holidaysShifts.holidays.vietnam.lunarNewYearDay1")
    case "lunarNewYearDay2":
      return i18n.t("attendance:holidaysShifts.holidays.vietnam.lunarNewYearDay2")
    case "lunarNewYearDay3":
      return i18n.t("attendance:holidaysShifts.holidays.vietnam.lunarNewYearDay3")
    case "hungKingsDay":
      return i18n.t("attendance:holidaysShifts.holidays.vietnam.hungKingsDay")
  }
}

/** Public holiday metadata entry for Vietnamese calendar date highlighting. */
export interface IVietnamHoliday {
  date: string
  name: string
  type: IHolidayType
  description: string
}

/** Returns Vietnam fixed and lunar national holidays configured for a given calendar year. */
export function getVietnamHolidays(year: number): IVietnamHoliday[] {
  const defaultDescription = i18n.t("attendance:holidaysShifts.holidays.vietnam.defaultDescription")

  const fixedHolidays = VIETNAM_FIXED_HOLIDAYS.map((holiday) => ({
    date: `${year}-${holiday.monthDay}`,
    name: getVietnamHolidayName(holiday.key),
    type: "NATIONAL" as const,
    description: defaultDescription,
  }))

  const lunarHolidays = (VIETNAM_LUNAR_HOLIDAYS_BY_YEAR.get(year) ?? []).map((holiday) => ({
    date: holiday.date,
    name: getVietnamHolidayName(holiday.key),
    type: "NATIONAL" as const,
    description: defaultDescription,
  }))

  return [...fixedHolidays, ...lunarHolidays].toSorted((a, b) => a.date.localeCompare(b.date))
}

/** Looks up a Vietnam public holiday by ISO date string (`YYYY-MM-DD`), returning `undefined` on workdays. */
export function getVietnamHolidayByDate(date: string): IVietnamHoliday | undefined {
  const year = Number(date.slice(0, 4))

  return getVietnamHolidays(year).find((holiday) => holiday.date === date)
}
