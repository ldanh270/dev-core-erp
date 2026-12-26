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
    SELF_ADJUSTMENT_FORBIDDEN: "Không được phép tự điều chỉnh quỹ phép của chính mình.",
    ENCASHMENT_PERMISSION_REQUIRED:
      "Quy đổi phép ra tiền lương yêu cầu thêm quyền cập nhật bảng lương (payroll.update).",
    ENCASHMENT_PART_TIME_FORBIDDEN:
      "Nhân sự làm việc theo giờ (Part-time Spent Time) không áp dụng quy đổi phép vào bảng lương tháng.",
    SUBORDINATE_FORBIDDEN: "Bạn không có quyền xem quỹ phép của nhân sự ngoài phạm vi quản lý.",
    CUSTOM_WINDOW_INVALID:
      "Khung giờ nghỉ tùy chỉnh phải nằm trong ngày và giờ kết thúc phải lớn hơn giờ bắt đầu.",
    MULTI_DAY_PARTIAL_FORBIDDEN:
      "Nghỉ theo buổi hoặc theo khung giờ chỉ áp dụng cho đơn nghỉ trong 1 ngày.",
    REVOKE_ONLY_APPROVED_LEAVE: "Chỉ có thể yêu cầu thu hồi đối với đơn nghỉ phép đã được duyệt.",
    REVOKE_ALREADY_REQUESTED: "Đơn nghỉ phép này đang có yêu cầu thu hồi chờ duyệt.",
    REVOKE_NOT_PENDING: "Đơn nghỉ phép này không có yêu cầu thu hồi nào đang chờ xử lý.",
    LEAVE_ALLOCATION_MISSING:
      "Đơn nghỉ có lương thiếu dữ liệu phân bổ ngày phép theo năm, không thể duyệt trừ phép.",
  },
} as const
