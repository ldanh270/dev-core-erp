/** User-facing attendance errors — keep in sync with AttendanceService guard clauses. */
export const ATTENDANCE_ERROR_MESSAGES = {
  UNAUTHORIZED: "Unauthorized",
  VALIDATION_ERROR: "Validation error",
  FORBIDDEN_EXPORT: "Forbidden: Only HR and Admins can export reports",
  SHIFT_NOT_FOUND: "Không tìm thấy ca làm việc cho hôm nay",
  NO_SCHEDULE_TODAY: "Hôm nay không có ca làm việc theo lịch",
  HOLIDAY_NO_SHIFT: "Hôm nay là ngày lễ và bạn không có ca làm việc được xếp",
  PUNCH_OUTSIDE_SHIFT_WINDOW: "Thời điểm chấm công nằm ngoài biên của ca làm việc",
  DUPLICATE_PUNCH: "Bạn vừa chấm công, vui lòng đợi ít nhất 60 giây trước khi quét lại",
  OUTSIDE_GPS_RADIUS: "Bạn đang ở ngoài phạm vi chấm công",
  SHIFT_GPS_NOT_CONFIGURED: "Ca làm việc yêu cầu GPS nhưng chưa được cấu hình tọa độ/bán kính",
  SHIFT_GPS_REQUIRED: "Vui lòng cấu hình tọa độ và bán kính GPS khi bật yêu cầu GPS",
  INVALID_TIMEZONE: "Múi giờ IANA không hợp lệ",
  SHIFT_OVERLAP_CONFLICT: "Ca làm việc bị chồng giờ với một ca khác trong cùng ngày",
  INVALID_DATE_FORMAT: "Invalid date format",
  SHIFT_TIME_FORMAT: "Format must be HH:mm",
  SHIFT_BREAK_PAIR_REQUIRED: "Break start and end time must be provided together",
  SHIFT_BREAK_OUTSIDE_SHIFT: "Break time must be fully inside the working shift",
  /** PT onsite: GPS check-in only after admin assigns a shift for today. */
  PT_NO_ASSIGNED_SHIFT:
    "Nhân viên part-time chưa được xếp ca hôm nay, không thể check-in/check-out",
} as const
