import { afterEach, describe, expect, it } from "vitest"

import { changeAppLocale } from "../src/i18n"
import { SUPPORTED_LOCALES } from "../src/i18n/i18n.constants"
import { translateToastMessage } from "../src/i18n/translate-toast"
import { extractErrorMessage } from "../src/utils/error-helper"

describe("translateToastMessage & localized runtime errors", () => {
  afterEach(async () => {
    await changeAppLocale(SUPPORTED_LOCALES.VI)
  })

  it("should_keep_vietnamese_messages_unchanged_in_vi_locale", () => {
    expect(translateToastMessage("Đã phê duyệt đơn thành công", SUPPORTED_LOCALES.VI)).toBe(
      "Đã phê duyệt đơn thành công",
    )
  })

  it("should_translate_exact_toast_messages_to_english_in_en_locale", () => {
    expect(translateToastMessage("Đã phê duyệt đơn thành công", SUPPORTED_LOCALES.EN)).toBe(
      "Request approved successfully",
    )
    expect(translateToastMessage("Tạo bảng lương thành công.", SUPPORTED_LOCALES.EN)).toBe(
      "Payroll run generated successfully.",
    )
  })

  it("should_translate_dynamic_parameterized_toast_messages_in_en_locale", () => {
    expect(translateToastMessage("Đã gửi thành công 3 đơn!", SUPPORTED_LOCALES.EN)).toBe(
      "Successfully submitted 3 requests!",
    )
    expect(
      translateToastMessage("Đã áp dụng template cho 12 nhân viên", SUPPORTED_LOCALES.EN),
    ).toBe("Applied template to 12 employees")
    expect(translateToastMessage("Đã đồng bộ 5 lượt ứng tuyển", SUPPORTED_LOCALES.EN)).toBe(
      "Synced 5 applications",
    )
  })

  it("should_localize_fallback_runtime_error_messages_when_locale_changes", async () => {
    expect(extractErrorMessage(null)).toBe("Đã xảy ra lỗi")

    await changeAppLocale(SUPPORTED_LOCALES.EN)
    expect(extractErrorMessage(null)).toBe("An error occurred")
  })
})
