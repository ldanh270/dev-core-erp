import type { DeepStringRecord } from "./common"

/** Vietnamese error page strings. */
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
} as const

export type ErrorsDictionary = DeepStringRecord<typeof viErrors>
