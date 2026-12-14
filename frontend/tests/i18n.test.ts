import {
  PART_TIME_AVAILABILITY_ASSIGN_VALIDATION,
  PART_TIME_AVAILABILITY_FORM_VALIDATION,
} from "@/config/entities/part-time-availability.config"
import { ROUTES } from "@/config/routes.config"
import { changeAppLocale, getCurrentLocale, i18n } from "@/i18n"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import {
  getLocalizedNavItemName,
  getLocalizedSubsystemName,
} from "@/utils/navigation/translate-nav-label"

import { afterEach, describe, expect, it } from "vitest"

describe("i18n VI/EN translation engine", () => {
  afterEach(async () => {
    await changeAppLocale(SUPPORTED_LOCALES.VI)
  })

  it("defaults to Vietnamese and translates common and attendance validation keys", () => {
    expect(getCurrentLocale()).toBe(SUPPORTED_LOCALES.VI)
    expect(i18n.t("actions.retry")).toBe("Thử lại")
    expect(PART_TIME_AVAILABILITY_FORM_VALIDATION.BUSY_WITH_SLOTS).toBe(
      "Ngày bận cả ngày không được có khung giờ rảnh",
    )
    expect(PART_TIME_AVAILABILITY_ASSIGN_VALIDATION.END_BEFORE_START).toBe(
      "Giờ kết thúc phải sau giờ bắt đầu",
    )
  })

  it("switches dynamically to English for both i18n.t and validation constant getters", async () => {
    await changeAppLocale(SUPPORTED_LOCALES.EN)

    expect(getCurrentLocale()).toBe(SUPPORTED_LOCALES.EN)
    expect(i18n.t("actions.retry")).toBe("Retry")
    expect(i18n.t("errors:notFound.title")).toBe("Page Not Found")
    expect(PART_TIME_AVAILABILITY_FORM_VALIDATION.BUSY_WITH_SLOTS).toBe(
      "A day marked busy all day cannot contain available time slots",
    )
    expect(PART_TIME_AVAILABILITY_FORM_VALIDATION.MAX_SLOTS).toBe(
      "You can add at most 4 available time slots per day",
    )
    expect(PART_TIME_AVAILABILITY_ASSIGN_VALIDATION.OUTSIDE_FREE_RANGE).toBe(
      "Assigned shift falls outside the employee's available slots",
    )
    expect(getLocalizedSubsystemName({ id: "hrm", name: "Nhân sự" })).toBe("HR Management")
    expect(getLocalizedNavItemName({ path: ROUTES.HRM.EMPLOYEES, name: "Hồ sơ nhân sự" })).toBe(
      "Employee Directory",
    )
    expect(i18n.t("navigation:userMenu.logout")).toBe("Sign out")
  })
})
