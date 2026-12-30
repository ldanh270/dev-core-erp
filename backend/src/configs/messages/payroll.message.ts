/** Localized Vietnamese error and workflow messages for payroll, salary components, and advances. */
export const PAYROLL_MESSAGES = {
  ERRORS: {
    SALARY_CONFIG_NOT_FOUND: (employeeId: string) =>
      `Không tìm thấy cấu hình lương đang hoạt động cho nhân viên ${employeeId}`,
    PAYROLL_NOT_FOUND: "Không tìm thấy bảng lương",
    PAYSLIP_NOT_FOUND: "Không tìm thấy phiếu lương",
    PAYROLL_ITEM_NOT_FOUND: "Không tìm thấy cột thành phần lương trong bảng lương",
    PAYSLIP_DETAIL_NOT_FOUND: "Không tìm thấy chi tiết thành phần trong phiếu lương",
    TEMPLATE_NOT_FOUND_CREATE: "Không tìm thấy mẫu phiếu lương sau khi tạo",
    TEMPLATE_NOT_FOUND_UPDATE: "Không tìm thấy mẫu phiếu lương sau khi cập nhật",
    INVALID_FORMULA: (error: string) => `Công thức không hợp lệ: ${error}`,
    FORMULA_MUST_BE_NUMBER: "Công thức phải trả về một số hợp lệ",
    INVALID_COMPONENT_CODE:
      "Mã thành phần phải bắt đầu bằng chữ cái hoặc '_', chỉ gồm chữ, số, '_', không trùng tên hàm Excel hay địa chỉ ô (vd A1, R1C1)",
    SALARY_COMPONENT_NOT_FOUND: "Không tìm thấy thành phần lương",
    SALARY_COMPONENT_CODE_EXISTS: "Mã thành phần lương đã tồn tại",
    SALARY_COMPONENT_SYSTEM_LOCKED: "Không thể sửa công thức hoặc xóa thành phần hệ thống",
    SALARY_COMPONENT_IN_USE:
      "Thành phần lương đang được sử dụng trong mẫu phiếu lương, bảng lương hoặc công thức khác, không thể xoá",
    SALARY_COMPONENT_REFERENCED_BY: (codes: string[]) =>
      `Thành phần này đang được tham chiếu trong công thức của: ${codes.join(", ")}`,
    PAYROLL_ALREADY_EXISTS: "Bảng lương cho kỳ này với tên này đã tồn tại",
    PAYROLL_LOCKED:
      "Bảng lương đã khóa (chờ duyệt / đã duyệt / đã thanh toán), không thể chỉnh sửa",
    PAYROLL_NO_ELIGIBLE_EMPLOYEES:
      "Không có nhân viên hợp lệ nào chưa được tính lương trong kỳ này",
    PAYROLL_DUPLICATE_EMPLOYEES: (names: string[]) =>
      `Nhân viên đã có trong bảng lương khác cùng kỳ: ${names.join(", ")}`,
    PAYROLL_DELETE_ONLY_DRAFT: "Chỉ có thể xóa bảng lương ở trạng thái nháp hoặc bị từ chối",
    PAYROLL_PAY_ONLY_APPROVED: "Chỉ có thể xác nhận thanh toán cho bảng lương đã phê duyệt",
    PAYROLL_REOPEN_ONLY_REJECTED: "Chỉ có thể mở lại nháp cho bảng lương đã bị từ chối",
    PAYROLL_SUBMIT_ONLY_DRAFT: "Chỉ có thể gửi phê duyệt cho bảng lương ở trạng thái nháp",
    REASON_REQUIRED: "Vui lòng nhập lý do rõ ràng (tối thiểu 5 ký tự)",
    ADJUSTMENT_NOT_FOUND: "Không tìm thấy khoản phát sinh lương",
    ADJUSTMENT_CODE_CONFLICT: "Mã khoản phát sinh đã tồn tại hoặc trùng mã thành phần lương",
    ADJUSTMENT_PERIOD_LOCKED: (payrollNames: string[]) =>
      `Kỳ lương đã có bảng lương khóa sổ (${payrollNames.join(", ")}). Vui lòng áp dụng cho kỳ kế tiếp hoặc mở lại nháp trước.`,
    ADVANCE_NOT_FOUND: "Không tìm thấy khoản tạm ứng lương",
    ADVANCE_BATCH_NOT_FOUND: "Không tìm thấy đợt tạm ứng lương",
    ADVANCE_INVALID_AMOUNT: "Số tiền tạm ứng phải lớn hơn 0",
    ADVANCE_INVALID_STATUS_TRANSITION: (from: string, to: string) =>
      `Không thể chuyển trạng thái tạm ứng từ ${from} sang ${to}`,
    ADVANCE_ALREADY_SETTLED: "Khoản tạm ứng này đã được tất toán hoàn toàn",
    ADVANCE_NO_ELIGIBLE_EMPLOYEES: "Không có nhân viên hợp lệ nào cho đợt tạm ứng này",
  },
} as const
