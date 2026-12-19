import type { DeepStringRecord } from "./common"

/** Vietnamese authentication, password recovery, and user profile UI strings. */
export const viAuth = {
  messages: {
    authorizationUnavailable: {
      title: "Không thể xác minh quyền truy cập",
      description:
        "Máy chủ xác thực đang tạm thời không phản hồi. Phiên đăng nhập của bạn vẫn được giữ.",
      retry: "Thử lại",
    },
    sessionExpired: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  },
  login: {
    heroTitle: "Thiết kế cho từng cá nhân",
    heroDescription: "Theo dõi phân tích và quản trị dữ liệu từ xa, mọi lúc mọi nơi!",
    title: "Đăng nhập",
    usernameLabel: "Tên đăng nhập",
    passwordLabel: "Mật khẩu",
    showPassword: "Hiện mật khẩu",
    hidePassword: "Ẩn mật khẩu",
    submit: "Đăng nhập",
    submitting: "Đang đăng nhập...",
    orDivider: "hoặc",
    resetPasswordAction: "Đặt lại mật khẩu",
    erdLink: "Xem Kiến trúc Dữ liệu & Sơ đồ ERD (75 bảng)",
    toasts: {
      loginFailed: "Đăng nhập thất bại. Vui lòng thử lại.",
    },
  },
  forgotPassword: {
    title: "Quên Mật Khẩu",
    description:
      "Vui lòng nhập email của bạn. Hệ thống sẽ gửi liên kết đặt lại mật khẩu về email này.",
    emailLabel: "Email",
    emailPlaceholder: "Nhập email của bạn...",
    submit: "Gửi yêu cầu",
    submitting: "Đang gửi...",
    toasts: {
      emailRequired: "Vui lòng nhập email",
      requestSent: "Liên kết đặt lại mật khẩu đã được gửi đến email của bạn.",
      requestFailed: "Có lỗi xảy ra khi gửi yêu cầu",
    },
  },
  resetPassword: {
    pageTitle: "Đặt lại mật khẩu",
    pageDescription: "Thiết lập mật khẩu mới cho tài khoản của bạn để tiếp tục truy cập hệ thống.",
    formTitle: "Thiết lập mật khẩu mới",
    formDescription: "Nhập mật khẩu mới an toàn cho tài khoản của bạn.",
    newPasswordLabel: "Mật khẩu mới",
    submit: "Đặt lại mật khẩu",
    backToLogin: "Quay lại đăng nhập",
    validatingToken: "Đang xác thực liên kết...",
    invalidTokenTitle: "Liên kết không hợp lệ",
    invalidTokenDescription:
      "Liên kết đặt lại mật khẩu đã hết hạn hoặc không tồn tại. Vui lòng yêu cầu lại.",
    toasts: {
      resetSuccess: "Mật khẩu đã được đặt lại thành công. Vui lòng đăng nhập.",
      resetFailed: "Không thể đặt lại mật khẩu",
    },
  },
  profile: {
    tabs: {
      profile: "Thông tin hồ sơ",
      password: "Đổi mật khẩu",
    },
    actions: {
      editProfile: "Chỉnh sửa hồ sơ",
    },
    fields: {
      fullName: "Họ và tên",
      phone: "Số điện thoại",
      dateOfBirth: "Ngày sinh",
      nationalId: "CMND / CCCD",
      address: "Địa chỉ thường trú",
      contactEmail: "Email liên hệ",
      position: "Chức vụ",
      systemRoles: "Vai trò hệ thống",
      employeeType: "Loại nhân sự",
      workScheduleType: "Hình thức làm việc",
      startDate: "Ngày bắt đầu",
      employmentStatus: "Trạng thái làm việc",
    },
    overview: {
      notUpdated: "Chưa cập nhật",
      personalInfoTitle: "Thông tin cá nhân",
      contactInfoTitle: "Thông tin liên hệ",
      jobInfoTitle: "Thông tin công việc",
    },
    sidebar: {
      changeAvatar: "Thay đổi ảnh đại diện",
      noPosition: "Chưa cập nhật chức vụ",
      uploadingAvatar: "Đang tải ảnh đại diện lên...",
      systemAccountTitle: "Tài khoản hệ thống",
      username: "Tên đăng nhập",
      employeeCode: "Mã nhân viên",
    },
    edit: {
      title: "Chỉnh sửa hồ sơ cá nhân",
      cancel: "Hủy",
      saving: "Đang lưu...",
      saveChanges: "Lưu thay đổi",
      phonePlaceholder: "VD: 0901234567",
    },
    password: {
      title: "Đổi mật khẩu tài khoản",
      description: "Vui lòng điền mật khẩu hiện tại và thiết lập mật khẩu mới.",
      oldPasswordLabel: "Mật khẩu hiện tại",
      newPasswordLabel: "Mật khẩu mới",
      confirmPasswordLabel: "Nhập lại mật khẩu mới",
      clearInputs: "Xóa nhập liệu",
      submit: "Cập nhật mật khẩu",
    },
    employeeLink: {
      title: "Hồ sơ chấm công liên kết",
      description: "Chọn hồ sơ nhân viên dùng cho Lịch của tôi và máy chấm công.",
      selectPlaceholder: "Chọn hồ sơ nhân viên",
      useOwnAccount: "Dùng chính tài khoản của tôi ({{fullName}})",
      currentlyLinked: "Đang liên kết: {{fullName}}",
      notLinked: "Chưa liên kết hồ sơ khác — dùng dữ liệu của tài khoản đăng nhập.",
      saveButton: "Lưu liên kết",
      toasts: {
        updateSuccess: "Đã cập nhật hồ sơ chấm công liên kết",
        updateFailed: "Không thể cập nhật liên kết",
      },
    },
    validation: {
      fullNameMin: "Họ và tên tối thiểu 2 ký tự",
      phoneInvalid: "Số điện thoại không hợp lệ",
      nationalIdMin: "CCCD/CMND tối thiểu 9 ký tự",
      oldPasswordRequired: "Mật khẩu hiện tại là bắt buộc",
      newPasswordMin: "Mật khẩu mới phải có tối thiểu 8 ký tự",
      newPasswordComplexity:
        "Mật khẩu phải gồm ít nhất 1 chữ hoa, 1 chữ thường, 1 chữ số và 1 ký tự đặc biệt",
      confirmPasswordRequired: "Vui lòng nhập lại mật khẩu mới",
      confirmPasswordMismatch: "Mật khẩu xác nhận không trùng khớp",
    },
    toasts: {
      profileUpdateSuccess: "Cập nhật thông tin hồ sơ thành công!",
      profileUpdateFailed: "Không thể cập nhật thông tin hồ sơ",
      passwordChangeSuccess: "Thay đổi mật khẩu thành công!",
      passwordChangeFailed: "Đổi mật khẩu thất bại. Vui lòng kiểm tra lại.",
      avatarUploadSuccess: "Cập nhật ảnh đại diện thành công!",
      avatarUploadFailed: "Không thể tải ảnh đại diện lên",
      avatarUploadShortError: "Không thể tải ảnh lên",
    },
    enums: {
      roles: {
        admin: "Quản trị viên",
        generalManager: "Tổng quản lý",
        hrManager: "Quản lý nhân sự",
        teamLeader: "Trưởng nhóm",
        employee: "Nhân viên",
      },
      status: {
        active: "Đang làm việc",
        inactive: "Tạm nghỉ",
        onLeave: "Nghỉ phép",
        terminated: "Đã nghỉ việc",
      },
      employeeType: {
        fullTime: "Chính thức",
        partTime: "Bán thời gian",
        contractor: "Hợp đồng",
        intern: "Thực tập",
      },
      workScheduleType: {
        fullTime: "Toàn thời gian",
        partTime: "Bán thời gian",
      },
    },
  },
} as const

export type AuthDictionary = DeepStringRecord<typeof viAuth>
