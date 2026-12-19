import type { DeepStringRecord } from "./common"

/** Vietnamese navigation, sidebar, subsystem switcher, user menu, and header strings. */
export const viNavigation = {
  subsystems: {
    dashboard: {
      name: "Tổng quan",
      description: "Bảng điều khiển cá nhân: chấm công, đơn từ, công việc và lịch tuần",
    },
    hrm: {
      name: "Nhân sự",
      description: "Quản lý hồ sơ, hợp đồng, bảo hiểm, công việc...",
    },
    application: {
      name: "Đơn từ",
      description: "Tạo đơn từ và duyệt đơn trực tuyến",
    },
    attendance: {
      name: "Chấm công",
      description: "Quản lý phân ca, chấm công và nghỉ phép",
    },
    payroll: {
      name: "Bảng lương",
      description: "Tự động tính và chi trả bảng lương",
    },
    recruitment: {
      name: "Tuyển dụng",
      description: "Quản lý hồ sơ ứng viên và lịch phỏng vấn",
    },
    project: {
      name: "Dự án",
      description: "Quản lý dự án, tiến độ công việc và báo cáo",
    },
    settings: {
      name: "Cài đặt",
      description: "Cài đặt hệ thống",
    },
    chat: {
      name: "Tin nhắn",
      description: "Trò chuyện nội bộ và trao đổi công việc",
    },
  },
  items: {
    dashboardOverview: "Tổng quan",
    hrmEmployees: "Hồ sơ nhân sự",
    hrmContracts: "Hợp đồng lao động",
    hrmInsurance: "Bảo hiểm",
    hrmActivityLogs: "Nhật ký hoạt động",
    hrmSecurityDashboard: "Tổng quan bảo mật",
    appMyApplications: "Đơn từ của tôi",
    appLeaves: "Tổng phép",
    appManage: "Bạn duyệt",
    appAll: "Đơn thư",
    attMySchedule: "Lịch làm việc của tôi",
    attMyAvailability: "Đăng ký lịch rảnh",
    attDashboard: "Bảng chấm công",
    attSummary: "Chấm công của tôi",
    attWorkSchedules: "Lịch làm việc",
    attPartTimeAvailability: "Xếp ca part-time",
    attWeeklySchedules: "Lịch hàng tuần",
    attWeeklyScheduleConfig: "Cấu hình lịch tuần",
    attShifts: "Ca làm việc",
    attLeaveBalances: "Quỹ phép nhân sự",
    attLeavePolicy: "Chính sách phép năm",
    attHolidays: "Ngày lễ",
    payrollList: "Kỳ lương",
    payrollComponents: "Thành phần lương",
    payrollVariables: "Biến hệ thống",
    payrollTemplates: "Mẫu phiếu lương",
    payrollCycle: "Chu kỳ lương",
    payrollEmployeeSalary: "Lương nhân sự",
    payrollMyPayslips: "Phiếu lương của tôi",
    recruitmentDashboard: "Tổng quan",
    recruitmentRequisitions: "Yêu cầu tuyển dụng",
    recruitmentCandidates: "Danh sách ứng viên",
    recruitmentMyInterviews: "Lịch phỏng vấn của tôi",
    recruitmentOAuthAccounts: "Tài khoản OAuth",
    recruitmentIntake: "Tiếp nhận ứng viên",
    projectMyProjects: "Dự án của tôi",
    projectList: "Danh sách dự án",
    projectCapacityBoard: "Dự báo capacity",
    settingsRoles: "Vai trò & Phân quyền",
    settingsRolePermissions: "Cấu hình quyền",
    settingsPermissions: "Phân quyền",
    chatInbox: "Hộp thoại",
  },
  userMenu: {
    signedInAs: "Đăng nhập với",
    profile: "Hồ sơ cá nhân",
    loginHistory: "Lịch sử đăng nhập",
    logout: "Đăng xuất",
    loggingOut: "Đang đăng xuất...",
  },
  personalTabs: {
    schedule: "Lịch của tôi",
    availability: "Lịch rảnh",
    payslips: "Lương của tôi",
    projects: "Dự án của tôi",
    applications: "Đơn của tôi",
  },
  theme: {
    lightMode: "Chế độ sáng",
    darkMode: "Chế độ tối",
  },
} as const

export type NavigationDictionary = DeepStringRecord<typeof viNavigation>
