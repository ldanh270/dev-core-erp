import type { DeepStringRecord } from "./common"

/** Vietnamese error page, runtime fallback, and error boundary strings. */
export const viErrors = {
  notFound: {
    badge: "ERROR 404 • PAGE NOT FOUND",
    title: "Trang Không Tồn Tại",
    description:
      "Đường dẫn liên kết không chính xác, trang đã bị xóa hoặc tài khoản của bạn chưa được cấp quyền truy cập.",
    goDashboard: "Về Bảng Điều Khiển",
    goLogin: "Đến Trang Đăng Nhập",
    goBack: "Quay Lại Trang Trước",
    quickLinks: {
      employees: "Nhân sự",
      attendance: "Chấm công",
      payroll: "Bảng lương",
      projects: "Dự án",
      applications: "Đơn từ",
      login: "Đăng nhập hệ thống",
    },
  },
  runtime: {
    serverError: "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.",
    serverErrorWithCode: "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau. (Mã lỗi: {{requestId}})",
    fallbackError: "Đã xảy ra lỗi",
    networkError: "Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.",
  },
  boundary: {
    title: "Đã xảy ra sự cố hiển thị",
    description:
      "Ứng dụng gặp lỗi không mong muốn. Vui lòng tải lại trang hoặc liên hệ quản trị viên nếu sự cố tiếp diễn.",
    reload: "Tải lại trang",
    devErrorTitle: "Error Message (Dev Only):",
    devStackTitle: "Component Stack Trace (Dev Only):",
  },
  authUnavailable: {
    title: "Không thể xác minh quyền truy cập",
    description:
      "Máy chủ xác thực đang tạm thời không phản hồi. Phiên đăng nhập của bạn vẫn được giữ.",
    retry: "Thử lại",
  },
} as const

export type ErrorsDictionary = DeepStringRecord<typeof viErrors>
