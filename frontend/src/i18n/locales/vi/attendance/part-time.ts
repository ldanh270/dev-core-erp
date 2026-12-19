import type { DeepStringRecord } from "../common"

/** Vietnamese part-time availability and shift assignment UI strings. */
export const viAttendancePartTime = {
  page: {
    title: "Xếp ca part-time",
    description: "Xếp ca theo giờ/phút trong khung rảnh nhân viên bán thời gian đã gửi.",
  },
  status: {
    draft: "Nháp",
    submitted: "Đã gửi",
    approved: "Đã duyệt",
    rejected: "Từ chối",
  },
  actions: {
    submit: "Gửi lịch rảnh",
    update: "Cập nhật lịch rảnh",
    submitSuccess: "Đã gửi lịch rảnh tuần này",
    updateSuccess: "Đã cập nhật lịch rảnh",
  },
  assign: {
    workDay: "Làm",
    offDay: "Không làm",
    offDayHint: "Không xếp ca ngày này",
    freeRangeHint: "Giờ làm phải nằm trong khung rảnh",
    allBusyWeek: "Nhân viên bận cả tuần — không thể xếp ca",
    clearWeekSuccess: "Đã xóa ca tuần này",
    suggest: "Gợi ý xếp ca",
    suggestSuccess: "Đã tạo gợi ý xếp ca tuần này",
    suggestEmpty: "Không có lịch rảnh để gợi ý",
    applySuggestion: "Áp dụng gợi ý",
    applySuggestionSuccess: "Đã áp dụng gợi ý — kiểm tra rồi xác nhận xếp ca",
    scoreLabel: "Điểm tin cậy",
  },
  weekNav: {
    previousWeek: "Tuần trước",
    nextWeek: "Tuần sau",
    nextUpcomingWeek: "Tuần kế tiếp",
  },
  daySummary: {
    busyAllDay: "Bận cả ngày",
    notDeclared: "Chưa khai báo",
  },
  dayColumn: {
    available: "Rảnh",
    busy: "Bận",
  },
  slot: {
    label: "Khung {{index}}",
    from: "Từ:",
    to: "Đến:",
    addSlot: "Thêm khung giờ",
    addedCount: "Đã thêm: {{count}}/{{max}} khung giờ",
    removeAriaLabel: "Xóa khung giờ",
    offDayAriaLabel: "Không làm ngày này",
    adjustWithinFreeRange: "Chỉnh giờ trong khung rảnh",
  },
  assignHeader: {
    availablePrefix: "Rảnh: {{summary}}",
  },
  assignPanel: {
    noteLabel: "Ghi chú:",
    allBusyWeekDescription: "Nhân viên đã đánh dấu bận cả tuần — không có ngày nào để xếp ca.",
    footerHint:
      "Chọn Làm/Không làm từng ngày. Giờ xếp ca phải nằm trong khung rảnh nhân viên đã gửi.",
    submitButton: "Xếp ca tuần này",
    assignSuccess: "Đã xếp {{assigned}} ca, bỏ qua {{skipped}} ngày",
    assignError: "Không thể xếp ca",
  },
  card: {
    assignedBadge: "Đã xếp ca",
    assignAriaLabel: "Xếp ca cho {{name}}",
  },
  adminView: {
    toolbarTitle: "Xếp ca theo lịch rảnh",
    submittedCount: "{{count}} nhân viên đã gửi lịch rảnh tuần này",
    emptyTitle: "Chưa có lịch rảnh trong tuần này",
    emptyDescription: "Chưa có nhân viên bán thời gian nào gửi lịch rảnh cho tuần đã chọn.",
  },
  employeeForm: {
    title: "Lịch rảnh tuần",
    description: "Khai báo khung giờ rảnh hoặc bận để quản lý xếp ca linh hoạt.",
    scheduleTitle: "Thời khóa biểu tuần",
    submittedTitle: "Lịch rảnh đã gửi",
    submittedDescription: "Bạn có thể chỉnh sửa và cập nhật nhiều lần trước khi quản lý xếp ca.",
    rejectedTitle: "Lịch rảnh bị từ chối",
    noteLabel: "Ghi chú gửi quản lý",
    notePlaceholder: "Ví dụ: Thứ 4 có thể đến muộn 15 phút do bận lịch thi...",
    saveError: "Không thể lưu lịch rảnh",
  },
  suggestionMatrix: {
    title: "Ma trận gợi ý cả đội",
    description: "Bỏ chọn nhân viên không muốn áp dụng; mở card bên dưới để sửa chi tiết.",
    confirmButton: "Xác nhận {{count}} nhân viên",
    confirmSuccess: "Đã xác nhận ca cho {{count}} nhân viên",
    confirmError: "Không thể xác nhận gợi ý",
    selectColumn: "Chọn",
    employeeColumn: "Nhân viên",
    selectEmployeeAriaLabel: "Chọn {{name}}",
    gapBadge: "Thiếu {{count}} · {{day}} {{shift}}",
  },
  fallback: {
    dayNumber: "Ngày {{day}}",
  },
} as const

export type AttendancePartTimeDictionary = DeepStringRecord<typeof viAttendancePartTime>
