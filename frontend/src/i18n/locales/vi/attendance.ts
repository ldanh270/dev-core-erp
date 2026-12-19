import { viAttendanceHolidaysShifts } from "./attendance/holidays-shifts"
import { viAttendancePartTime } from "./attendance/part-time"
import { viAttendanceRecordsSummary } from "./attendance/records-summary"
import { viAttendanceScannerCalendar } from "./attendance/scanner-calendar"
import type { DeepStringRecord } from "./common"

/** Vietnamese attendance domain copy, scanner/calendar UI, and validation messages. */
export const viAttendance = {
  partTimeAvailability: {
    assignValidation: {
      incomplete: "Nhập đủ giờ bắt đầu và kết thúc",
      endBeforeStart: "Giờ kết thúc phải sau giờ bắt đầu",
      outsideFreeRange: "Giờ làm ngoài khung rảnh của nhân viên",
      checkAssignments: "Kiểm tra lại khung giờ xếp ca",
    },
    formValidation: {
      busyWithSlots: "Ngày bận cả ngày không được có khung giờ rảnh",
      emptyDaySlots: "Phải khai báo khung rảnh hoặc đánh dấu bận cả ngày",
      slotTooShort: "Mỗi khung rảnh phải dài ít nhất 30 phút",
      slotOverlap: "Khung giờ trong cùng ngày không được chồng lấn",
      maxSlots: "Mỗi ngày tối đa 4 khung giờ rảnh",
      checkForm: "Kiểm tra lại lịch rảnh trước khi gửi",
    },
  },
  scannerCalendar: viAttendanceScannerCalendar,
  recordsSummary: viAttendanceRecordsSummary,
  holidaysShifts: viAttendanceHolidaysShifts,
  partTime: viAttendancePartTime,
} as const

export type AttendanceDictionary = DeepStringRecord<typeof viAttendance>
