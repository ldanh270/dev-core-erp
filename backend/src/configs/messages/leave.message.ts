/** Centralized domain error messages for leave policy and balance workflows. */
export const LEAVE_MESSAGES = {
  ERRORS: {
    EMPLOYEE_NOT_FOUND: "Không tìm thấy hồ sơ nhân sự.",
    INVALID_QUOTA_FORMULA: (error: string) => `Công thức cấp phép năm không hợp lệ: ${error}`,
    INVALID_CARRY_OVER_FORMULA: (error: string) => `Công thức phép tồn không hợp lệ: ${error}`,
    INVALID_ADJUSTMENT_DAYS: "Số ngày điều chỉnh phải khác 0.",
    ENCASHMENT_PERIOD_REQUIRED:
      "Quy đổi phép ra tiền bắt buộc chọn kỳ lương áp dụng (năm và tháng).",
    INSUFFICIENT_BALANCE_FOR_ADJUSTMENT: (remaining: number, deduct: number) =>
      `Không đủ quỹ phép để trừ ${deduct} ngày (còn khả dụng: ${remaining} ngày).`,
    LEAVE_DAYS_ZERO: "Khoảng thời gian xin nghỉ không có ngày làm việc nào hợp lệ.",
    BACKDATE_NOT_ALLOWED: "Chính sách công ty không cho phép tạo đơn nghỉ lùi ngày.",
    BACKDATE_LIMIT_EXCEEDED: (maxDays: number) =>
      `Chỉ được phép tạo đơn nghỉ lùi tối đa ${maxDays} ngày.`,
    CUTOFF_PASSED: (minutes: number) =>
      `Phải gửi đơn nghỉ trước giờ vào ca tối thiểu ${minutes} phút.`,
    PAYROLL_PERIOD_LOCKED: (month: number, year: number) =>
      `Kỳ lương tháng ${month}/${year} đã được chốt, không thể tạo hoặc duyệt đơn nghỉ trong kỳ này.`,
    SHIFT_ALREADY_WORKED:
      "Không thể tạo đơn nghỉ cả ngày cho ngày bạn đã chấm công làm việc thực tế.",
  },
} as const
