/** Vietnamese common UI strings shared across components and layouts. */
export const viCommon = {
  actions: {
    confirm: "Xác nhận",
    cancel: "Hủy bỏ",
    retry: "Thử lại",
    save: "Lưu",
    edit: "Chỉnh sửa",
    delete: "Xóa",
    close: "Đóng",
    back: "Quay lại",
    reset: "Đặt lại",
    apply: "Áp dụng",
    clear: "Xóa",
    viewDetail: "Xem chi tiết",
    processing: "Đang xử lý...",
    actions: "Thao tác",
  },
  search: {
    placeholder: "Tìm kiếm...",
    ariaLabel: "Tìm kiếm",
    triggerAriaLabel: "Kích hoạt tìm kiếm",
    clearAriaLabel: "Xóa nội dung tìm kiếm",
  },
  pagination: {
    show: "Hiển thị",
    of: "trên",
    previous: "Trước",
    next: "Sau",
    previousAriaLabel: "Đi đến trang trước",
    nextAriaLabel: "Đi đến trang sau",
    previousTitle: "Trang trước",
    nextTitle: "Trang sau",
  },
  table: {
    noSearchResultsTitle: "Không tìm thấy kết quả phù hợp",
    noSearchResultsDescription: 'Không có bản ghi nào khớp với từ khóa "{{keyword}}".',
    emptyTitle: "Không có dữ liệu",
    emptyDescription: "Chưa có bản ghi nào được ghi nhận.",
  },
  datePicker: {
    selectDate: "Chọn ngày...",
    selectRange: "Chọn khoảng ngày...",
    fromDate: "Từ {{date}}",
    toDate: "Đến {{date}}",
  },
  dialog: {
    defaultTitle: "Hộp thoại",
    defaultDescription: "Cửa sổ tương tác",
    drawerTitle: "Bảng chi tiết",
    drawerDescription: "Bảng xem chi tiết nội dung",
  },
  states: {
    loading: "Đang tải...",
    emptyTitle: "Không tìm thấy dữ liệu",
    emptyDescription: "Chưa có bản ghi nào được ghi nhận.",
    errorTitle: "Không thể tải dữ liệu",
    errorDescription: "Đã xảy ra sự cố khi tải dữ liệu. Vui lòng thử lại.",
  },
  confirm: {
    defaultTitle: "Xác nhận hành động",
    defaultDescription: "Bạn có chắc chắn muốn thực hiện hành động này?",
  },
  prompt: {
    defaultTitle: "Nhập thông tin",
  },
  language: {
    label: "Ngôn ngữ",
    switchAriaLabel: "Chuyển đổi ngôn ngữ",
  },
} as const

/** Recursive string-leaf shape shared across all locale dictionaries for compile-time parity. */
export type DeepStringRecord<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringRecord<T[K]>
}

export type CommonDictionary = DeepStringRecord<typeof viCommon>
