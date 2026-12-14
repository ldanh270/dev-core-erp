/** Vietnamese common UI strings shared across components and layouts. */
export const viCommon = {
  actions: {
    confirm: "Xác nhận",
    cancel: "Hủy bỏ",
    retry: "Thử lại",
    save: "Lưu",
    delete: "Xóa",
    close: "Đóng",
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
