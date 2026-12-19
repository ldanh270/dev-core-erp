import { SUPPORTED_LOCALES, type SupportedLocale } from "./i18n.constants"

interface IDynamicMessagePattern {
  pattern: RegExp
  replace: (match: RegExpMatchArray) => string
}

/**
 * Single Source of Truth VI -> EN dictionary for toast notifications, validation messages,
 * confirmation prompts, and domain `*_MESSAGES` constants across all ERP modules.
 * Uses `Map` for O(1) lookup without dynamic object-injection risk.
 */
const VI_TO_EN_MESSAGES = new Map<string, string>([
  // Auth & profile
  ["Không thể xác minh quyền truy cập", "Unable to verify permissions"],
  [
    "Máy chủ xác thực đang tạm thời không phản hồi. Phiên đăng nhập của bạn vẫn được giữ.",
    "The authentication server is temporarily unavailable. Your active session has been preserved.",
  ],
  [
    "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
    "Your session has expired. Please sign in again.",
  ],
  [
    "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.",
    "Your session has expired. Please sign in again.",
  ],
  ["Cập nhật ảnh đại diện thành công!", "Avatar updated successfully!"],
  ["Cập nhật thông tin hồ sơ thành công!", "Profile updated successfully!"],
  ["Thay đổi mật khẩu thành công!", "Password changed successfully!"],
  [
    "Liên kết đặt lại mật khẩu đã được gửi đến email của bạn.",
    "A password reset link has been sent to your email.",
  ],
  [
    "Mật khẩu đã được đặt lại thành công. Vui lòng đăng nhập.",
    "Your password has been reset successfully. Please sign in.",
  ],
  ["Vui lòng nhập email", "Please enter your email address"],

  // Employees, contracts, roles & security
  ["Tạo mới hồ sơ nhân sự thành công", "Employee profile created successfully"],
  ["Tạo mới hợp đồng lao động thành công", "Employment contract created successfully"],
  ["Đang thực hiện ký hợp đồng...", "Signing contract..."],
  ["Đã cho nhân sự nghỉ việc thành công.", "Employee terminated successfully."],
  ["Đã kích hoạt lại nhân sự thành công.", "Employee reactivated successfully."],
  ["Đã mở khóa tài khoản thành công", "Account unlocked successfully"],
  ["Đã mở khóa tài khoản thành công.", "Account unlocked successfully."],
  ["Có lỗi xảy ra khi cập nhật trạng thái nhân sự.", "Failed to update employee status."],
  ["Có lỗi xảy ra khi kích hoạt lại nhân sự.", "Failed to reactivate employee."],
  ["Có lỗi xảy ra khi mở khóa tài khoản.", "Failed to unlock account."],
  ["Không thể mở khóa tài khoản", "Unable to unlock account"],
  ["Tạo chức vụ mới thành công", "Position created successfully"],
  ["Cập nhật chức vụ thành công", "Position updated successfully"],
  ["Xóa chức vụ thành công", "Position deleted successfully"],
  ["Xóa chức vụ thất bại", "Failed to delete position"],
  ["Tạo vai trò mới thành công", "Role created successfully"],
  ["Cập nhật vai trò thành công", "Role updated successfully"],
  ["Xóa vai trò thành công", "Role deleted successfully"],
  ["Cập nhật quyền thành công", "Permissions updated successfully"],
  ["Lưu cấu hình phân quyền thành công", "Permission configuration saved successfully"],
  ["Lưu cấu hình thất bại", "Failed to save configuration"],
  ["Không thể tạo vai trò", "Unable to create role"],
  ["Không thể cập nhật vai trò", "Unable to update role"],
  ["Không thể xóa vai trò", "Unable to delete role"],
  ["Không thể cập nhật quyền", "Unable to update permissions"],
  ["Đã xóa nhân sự khỏi vai trò", "Employee removed from role"],
  ["Vui lòng chọn Họ và tên người lao động", "Please select the employee's full name"],
  ["Vui lòng nhập Mã hợp đồng", "Please enter the contract code"],
  ["Vui lòng điền đầy đủ tên và mã chức vụ", "Please enter both position name and code"],
  ["Vui lòng điền đầy đủ thông tin vai trò", "Please fill in all role details"],
  ["Vui lòng nhập tên vai trò", "Please enter the role name"],
  ["Vui lòng kiểm tra lại các thông tin bắt buộc", "Please check all required fields"],
  ["Vui lòng kiểm tra thông tin trong Công việc", "Please check the Job Information section"],
  ["Vui lòng kiểm tra thông tin trong Sơ yếu lý lịch", "Please check the Personal Profile section"],
  ["Chọn chức danh", "Select a position"],
  ["Chọn ít nhất 1 nhân viên", "Select at least 1 employee"],

  // Applications & leave requests
  ["Lỗi khi tải chi tiết đơn", "Failed to load request details"],
  ["Lỗi khi tải danh sách đơn", "Failed to load requests"],
  ["Lỗi khi tải danh sách đơn cần duyệt", "Failed to load pending requests"],
  ["Lỗi khi phê duyệt đơn", "Failed to approve request"],
  ["Lỗi khi từ chối đơn", "Failed to reject request"],
  ["Lỗi khi hủy đơn", "Failed to cancel request"],
  ["Lỗi khi xác nhận đổi ca", "Failed to confirm shift swap"],
  ["Lỗi khi từ chối đổi ca", "Failed to reject shift swap"],
  ["Lỗi không xác định khi gửi đơn", "Unexpected error while submitting request"],
  ["Lỗi không xác định khi gửi nhiều đơn", "Unexpected error while submitting requests"],
  [
    "Không thể kết nối server. Vui lòng kiểm tra backend đang chạy.",
    "Unable to connect to the server. Please check that the backend is running.",
  ],
  ["Đơn đã được gửi thành công!", "Request submitted successfully!"],
  ["Đã phê duyệt đơn thành công", "Request approved successfully"],
  ["Đã từ chối đơn thành công", "Request rejected successfully"],
  ["Đã hủy đơn thành công", "Request cancelled successfully"],
  [
    "Đã xác nhận đổi ca. Đơn đang chờ người duyệt phê duyệt.",
    "Shift swap confirmed. The request is now awaiting manager approval.",
  ],
  ["Đã từ chối đổi ca", "Shift swap rejected"],
  ["Thêm mới loại chế độ thành công", "Regime category added successfully"],
  ["Thêm mới thất bại, vui lòng thử lại", "Failed to create item, please try again"],
  ["Vui lòng chọn ngày bắt đầu", "Please select a start date"],
  ["Vui lòng chọn người duyệt", "Please select an approver"],
  ["Vui lòng nhập lý do từ chối", "Please enter a rejection reason"],
  ["Vui lòng nhập lý do không duyệt", "Please enter a rejection reason"],
  ["Vui lòng nhập ID ca làm việc", "Please enter a shift ID"],
  ["Vui lòng nhập ID ca của bạn", "Please enter your shift ID"],
  ["Số phút muộn/sớm phải từ 1 đến 480", "Minutes late/early must be between 1 and 480"],
  [
    "Không thể đăng ký thôi việc cho ngày trong quá khứ",
    "Cannot submit a resignation request for a past date",
  ],
  ["Vui lòng nhập tên chế độ", "Please enter the regime name"],
  ["Vui lòng nhập thời gian đi muộn tối đa", "Please enter maximum late minutes"],
  ["Vui lòng nhập thời gian về sớm tối đa", "Please enter maximum early leave minutes"],

  // Attendance, shifts, schedules & holidays
  ["Lỗi khi chấm công", "Attendance check failed"],
  ["Tên ca phải có ít nhất 2 ký tự", "Shift name must be at least 2 characters"],
  ["Thời gian phải theo định dạng HH:mm", "Time must be in HH:mm format"],
  ["Vui lòng nhập đủ giờ bắt đầu và kết thúc nghỉ", "Please enter both break start and end times"],
  [
    "Thời gian nghỉ phải nằm hoàn toàn trong ca",
    "Break time must fall completely within the shift",
  ],
  ["Vĩ độ phải là một số", "Latitude must be a number"],
  ["Kinh độ phải là một số", "Longitude must be a number"],
  ["Bán kính phải là một số", "Radius must be a number"],
  ["Đã tạo ca làm việc", "Work shift created"],
  ["Đã cập nhật ca làm việc", "Work shift updated"],
  ["Không thể tạo ca làm việc", "Unable to create work shift"],
  ["Không thể cập nhật ca làm việc", "Unable to update work shift"],
  ["Xác nhận xoá ca làm việc này?", "Delete this work shift?"],
  ["Thêm ngày lễ thất bại", "Failed to add holiday"],
  ["Đã cập nhật ngày lễ", "Holiday updated"],
  ["Đã xóa ngày lễ", "Holiday deleted"],
  ["Xác nhận xoá template này?", "Delete this template?"],
  ["Đã xoá template", "Template deleted"],
  ["Đã cập nhật template", "Template updated"],
  ["Đã tạo template lịch hàng tuần", "Weekly schedule template created"],
  ["Ngày kích hoạt không hợp lệ", "Invalid trigger day"],
  ["Đã lưu cấu hình tự động sinh lịch tuần", "Weekly schedule automation config saved"],
  ["Không thể lưu cấu hình lịch tuần", "Unable to save weekly schedule config"],
  ["Check-in thành công!", "Checked in successfully!"],
  ["Check-out thành công!", "Checked out successfully!"],
  ["Trình duyệt không hỗ trợ lấy vị trí GPS", "Your browser does not support GPS location"],
  [
    "Vui lòng cho phép truy cập vị trí để chấm công",
    "Please allow location access to record attendance",
  ],
  ["Vui lòng nhập đủ tên và khoảng ngày", "Please enter both name and date range"],
  ["Đã cập nhật hồ sơ chấm công liên kết", "Linked attendance record updated"],

  // Payroll
  ["Cập nhật cấu hình lương thành công", "Salary configuration updated successfully"],
  ["Tạo mẫu phiếu lương thành công.", "Payslip template created successfully."],
  ["Cập nhật mẫu phiếu lương thành công.", "Payslip template updated successfully."],
  ["Xoá mẫu phiếu lương thành công", "Payslip template deleted successfully"],
  ["Cập nhật cấu hình thành công", "Configuration updated successfully"],
  ["Tạo bảng lương thành công.", "Payroll run generated successfully."],
  ["Duyệt bảng lương thành công.", "Payroll run approved successfully."],
  ["Từ chối bảng lương thành công.", "Payroll run rejected successfully."],
  ["Tạo thành phần lương thành công.", "Salary component created successfully."],
  ["Cập nhật thành phần lương thành công.", "Salary component updated successfully."],
  ["Xoá thành phần lương thành công.", "Salary component deleted successfully."],
  ["Tạo biến số lương thành công", "Salary variable created successfully"],
  ["Cập nhật biến số lương thành công", "Salary variable updated successfully"],
  ["Xoá biến số lương thành công", "Salary variable deleted successfully"],
  ["Có lỗi xảy ra khi cập nhật cấu hình lương", "Failed to update salary configuration"],
  [
    "Lỗi khi lưu mẫu phiếu lương. Vui lòng thử lại.",
    "Failed to save payslip template. Please try again.",
  ],
  ["Lỗi khi xoá mẫu phiếu lương", "Failed to delete payslip template"],
  ["Có lỗi xảy ra khi cập nhật cấu hình", "Failed to update configuration"],
  ["Lỗi khi tạo bảng lương", "Failed to generate payroll run"],
  ["Lỗi khi duyệt bảng lương", "Failed to approve payroll run"],
  ["Lỗi khi từ chối bảng lương", "Failed to reject payroll run"],
  [
    "Có lỗi xảy ra khi lưu thành phần lương. Vui lòng thử lại.",
    "Failed to save salary component. Please try again.",
  ],
  ["Lỗi khi xoá thành phần lương", "Failed to delete salary component"],
  ["Lỗi khi tạo biến số lương", "Failed to create salary variable"],
  ["Lỗi khi cập nhật biến số lương", "Failed to update salary variable"],
  ["Lỗi khi xoá biến số lương", "Failed to delete salary variable"],
  ["Đã gửi feedback phiếu lương", "Payslip feedback submitted"],
  ["Chọn ngày và nhập nội dung feedback", "Select a date and enter feedback details"],
  [
    "Không gửi được feedback. Kiểm tra ngày có ca làm rồi thử lại.",
    "Failed to submit feedback. Verify the selected date has a shift and try again.",
  ],

  // Projects & tasks
  ["Nhân viên part-time cần mức lương theo giờ", "Part-time employees require an hourly rate"],
  ["Cập nhật công việc thành công", "Task updated successfully"],
  ["Cập nhật thành viên thành công", "Member updated successfully"],
  ["Cập nhật thông tin dự án thành công", "Project details updated successfully"],
  ["Thêm thành viên vào dự án thành công", "Member added to project successfully"],
  ["Đã xóa thành viên khỏi dự án", "Member removed from project"],
  ["Đã cập nhật công việc", "Task updated"],
  ["Đã di chuyển công việc", "Task moved"],
  ["Đã cập nhật trạng thái công việc", "Task status updated"],
  ["Đã tạo cột trạng thái mới", "New status column created"],
  ["Đã xóa cột trạng thái", "Status column deleted"],
  ["Đã cập nhật thứ tự các cột", "Column order updated"],
  ["Đã thêm vai trò dự án mới", "New project role added"],
  ["Đã cập nhật vai trò dự án", "Project role updated"],
  ["Đã xóa vai trò dự án", "Project role deleted"],
  ["Không thể xóa vai trò Trưởng nhóm mặc định", "Cannot delete the default Team Lead role"],
  ["Đã thêm loại yêu cầu mới", "New issue tracker added"],
  ["Đã cập nhật loại yêu cầu", "Issue tracker updated"],
  ["Đã xóa loại yêu cầu", "Issue tracker deleted"],
  ["Đã áp dụng bộ lọc và dòng thời gian", "Filters and timeline applied"],
  ["Đã khôi phục bộ lọc mặc định", "Default filters restored"],
  ["Đã áp dụng: Công việc do tôi tạo", "Applied: Issues created by me"],
  ["Đã áp dụng: Công việc được cập nhật gần đây", "Applied: Recently updated issues"],
  ["Đã áp dụng: Công việc phân công cho tôi", "Applied: Issues assigned to me"],
  ["Đã áp dụng: Công việc tôi quan tâm", "Applied: Issues I watch"],
  ["Đã lưu truy vấn thành công", "Query saved successfully"],
  ["Đã xóa truy vấn thành công", "Query deleted successfully"],
  ["Dữ liệu truy vấn không hợp lệ", "Invalid query data"],
  ["Không thể đọc dữ liệu truy vấn đã lưu", "Unable to read saved query data"],
  ["Vui lòng chọn một công việc để xem chi tiết", "Please select a task to view details"],
  ["Vui lòng chọn một dự án để xem chi tiết", "Please select a project to view details"],
  ["Vui lòng chọn ít nhất 1 công việc để tạo.", "Please select at least 1 task to create."],
  ["Ngày bắt đầu không được sau hạn hoàn thành", "Start date cannot be after due date"],
  ["Ngày kết thúc phải sau hoặc bằng ngày bắt đầu", "End date must be on or after start date"],
  [
    "Không thể sinh công việc tự động. Vui lòng kiểm tra API Key hoặc thử lại sau.",
    "Unable to generate tasks automatically. Please check your API key or try again later.",
  ],
  [
    "Không thể tải gợi ý từ AI. Vui lòng thử lại sau.",
    "Unable to load AI suggestions. Please try again later.",
  ],
  [
    "Lỗi khi tạo công việc. Một số công việc có thể chưa được lưu.",
    "Error creating tasks. Some tasks may not have been saved.",
  ],

  // Recruitment
  ["Chỉ hỗ trợ file CSV, XLSX hoặc XLS", "Only CSV, XLSX, or XLS files are supported"],
  ["Chưa chọn vòng phỏng vấn", "No interview round selected"],
  ["Vui lòng nhập tên nhận diện cho tài khoản này", "Please enter a display name for this account"],
  ["Đường dẫn đăng nhập Google không hợp lệ", "Invalid Google sign-in URL"],
  ["Không lấy được đường dẫn đăng nhập Google", "Unable to retrieve Google sign-in URL"],
  ["Lỗi khi kết nối dịch vụ Google OAuth", "Failed to connect Google OAuth service"],
  ["Không thể lưu cấu hình Google Form", "Unable to save Google Form configuration"],
  ["Kênh chưa được cấu hình hoặc chưa có đường dẫn", "Channel is not configured or missing a URL"],
  ["Lỗi khi di chuyển", "Failed to move item"],
  ["Lỗi khi tạo lịch phỏng vấn", "Failed to schedule interview"],
  ["Lỗi khi cập nhật", "Failed to update"],
  ["Lỗi khi hoàn thành phỏng vấn", "Failed to complete interview"],
  ["Lỗi khi tạo đánh giá", "Failed to create feedback"],
  ["Lỗi khi cập nhật đánh giá", "Failed to update feedback"],
  ["Lỗi khi tạo offer", "Failed to create offer"],
  ["Lỗi khi gửi offer", "Failed to send offer"],
  ["Lỗi khi phản hồi offer", "Failed to respond to offer"],
  ["Lỗi khi tạo kiểm tra", "Failed to create background check"],
  ["Lỗi khi bắt đầu kiểm tra", "Failed to start background check"],
  ["Lỗi khi hoàn thành kiểm tra", "Failed to complete background check"],
  ["Lỗi khi lưu cấu hình OAuth", "Failed to save OAuth configuration"],
  ["Lỗi khi xóa cấu hình OAuth", "Failed to delete OAuth configuration"],
  ["Đã thêm ghi chú", "Note added"],
  ["Cập nhật trạng thái thành công", "Status updated successfully"],
  ["Đã cập nhật trạng thái", "Status updated"],
  ["Đã phân công người phụ trách", "Assignee updated"],
  ["Đã tạo lịch phỏng vấn thành công", "Interview scheduled successfully"],
  ["Đã tạo lịch phỏng vấn", "Interview scheduled"],
  ["Đã cập nhật thông tin vòng phỏng vấn thành công", "Interview round updated successfully"],
  ["Đã cập nhật lịch phỏng vấn", "Interview updated"],
  ["Đã hoàn thành phỏng vấn", "Interview completed"],
  ["Đã tạo đánh giá", "Feedback created"],
  ["Đã cập nhật đánh giá", "Feedback updated"],
  ["Đã tạo offer", "Offer created"],
  ["Đã gửi offer", "Offer sent"],
  ["Đã phản hồi offer", "Offer response recorded"],
  ["Đã tạo kiểm tra background", "Background check created"],
  ["Đã bắt đầu kiểm tra background", "Background check started"],
  ["Đã hoàn thành kiểm tra background", "Background check completed"],
  ["Đã lưu cấu hình Google Form", "Google Form configuration saved"],
  ["Đã tạo và public Google Form", "Google Form created and published"],
  ["Đã ghi nhận bài đăng", "Job posting recorded"],
  ["Kết nối tài khoản Google thành công!", "Google account connected successfully!"],
  ["Đã lưu cấu hình OAuth", "OAuth configuration saved"],
  ["Đã xóa cấu hình OAuth", "OAuth configuration deleted"],
  ["Đã tạo yêu cầu tuyển dụng", "Job requisition created"],
  ["Đã cập nhật yêu cầu tuyển dụng", "Job requisition updated"],
  ["Đã phê duyệt yêu cầu tuyển dụng", "Job requisition approved"],
  ["Đã đóng yêu cầu tuyển dụng", "Job requisition closed"],
  ["Đã gửi yêu cầu phê duyệt", "Approval request submitted"],
  ["Đã thêm ứng viên", "Candidate added"],
  ["Đã cập nhật ứng viên", "Candidate updated"],
  ["Đã di chuyển ứng viên", "Candidate moved"],
  ["Đã thêm ứng viên vào giai đoạn mặc định", "Candidate added to default stage"],
  ["Đã tạo đơn ứng tuyển", "Application created"],
  [
    "Đã lưu trữ bài đăng, ứng viên và lịch sử vẫn được giữ lại",
    "Posting archived; candidates and history are preserved",
  ],
  ["Đã sao chép đường dẫn ứng tuyển!", "Application link copied!"],
  ["Hủy liên kết tài khoản", "Unlink account"],
  ["Hủy liên kết", "Unlink"],
  ["Giữ lại", "Keep"],

  // Chat, files, clipboard & exports
  ["Tạo nhóm chat thành công", "Group chat created successfully"],
  ["Đã thêm thành viên vào nhóm", "Member added to group"],
  ["Đã chuyển tiếp tin nhắn", "Message forwarded"],
  ["Đã xoá cuộc trò chuyện", "Conversation deleted"],
  ["Không thể gửi tin nhắn", "Unable to send message"],
  ["Không thể tải tệp đính kèm", "Unable to load attachment"],
  ["Tệp đính kèm vượt quá giới hạn cho phép", "Attachment exceeds the allowed size limit"],
  ["Đã sao chép liên kết vào bộ nhớ tạm", "Link copied to clipboard"],
  ["Đã sao chép mã nguồn!", "Source code copied!"],
  ["Đã sao chép metadata bảng.", "Table metadata copied."],
  [
    "Không thể sao chép metadata. Hãy kiểm tra quyền truy cập clipboard.",
    "Unable to copy metadata. Please check clipboard permissions.",
  ],
  [
    "Không thể mở toàn màn hình. Hãy kiểm tra quyền của trình duyệt.",
    "Unable to enter fullscreen. Please check browser permissions.",
  ],
  ["Không có dữ liệu nào khớp với bộ lọc hiện tại.", "No data matches the current filters."],
  ["Có lỗi xảy ra khi xuất báo cáo.", "Failed to export report."],
  ["Đã hủy xuất báo cáo.", "Report export cancelled."],
  [
    "Vui lòng chọn khoảng thời gian (Từ ngày - Đến ngày) để xuất báo cáo.",
    "Please select a date range (From - To) to export the report.",
  ],
])

/**
 * Dynamic regex patterns for parameterized Vietnamese toast/notification messages.
 * Keeps dynamic interpolation counts/names intact when translating to English.
 */
const VI_TO_EN_DYNAMIC_PATTERNS: readonly IDynamicMessagePattern[] = [
  {
    pattern: /^Đã gửi thành công (\d+) đơn!$/,
    replace: (m) => `Successfully submitted ${m[1]} requests!`,
  },
  {
    pattern: /^Lỗi server \((\d+)\)$/,
    replace: (m) => `Server error (${m[1]})`,
  },
  {
    pattern: /^Đã thêm (\d+) ngày nghỉ$/,
    replace: (m) => `Added ${m[1]} holidays`,
  },
  {
    pattern: /^Đã áp dụng template cho (\d+) nhân viên$/,
    replace: (m) => `Applied template to ${m[1]} employees`,
  },
  {
    pattern: /^Đã áp dụng truy vấn: (.+)$/,
    replace: (m) => `Applied query: ${m[1]}`,
  },
  {
    pattern: /^Đã tự động áp dụng truy vấn: (.+)$/,
    replace: (m) => `Auto-applied query: ${m[1]}`,
  },
  {
    pattern: /^Đã đồng bộ (\d+) lượt ứng tuyển$/,
    replace: (m) => `Synced ${m[1]} applications`,
  },
  {
    pattern: /^Đã gán mẫu phiếu lương cho (\d+) nhân viên$/,
    replace: (m) => `Assigned payslip template to ${m[1]} employees`,
  },
  {
    pattern: /^Đã tạo (\d+)\/(\d+) lượt ứng tuyển$/,
    replace: (m) => `Created ${m[1]}/${m[2]} applications`,
  },
  {
    pattern: /^Đã tạo thành công (\d+) công việc mới bằng AI!$/,
    replace: (m) => `Successfully generated ${m[1]} new tasks with AI!`,
  },
  {
    pattern: /^Đã thêm (\d+) tệp đính kèm \(bản nháp\)$/,
    replace: (m) => `Added ${m[1]} attachments (draft)`,
  },
  {
    pattern: /^Đã thêm khoản phụ cấp mới: (.+)$/,
    replace: (m) => `Added new allowance: ${m[1]}`,
  },
  {
    pattern: /^Đã xác nhận ca cho (\d+) nhân viên$/,
    replace: (m) => `Confirmed shifts for ${m[1]} employees`,
  },
  {
    pattern: /^Đã xếp (\d+) ca, bỏ qua (\d+) ngày$/,
    replace: (m) => `Assigned ${m[1]} shifts, skipped ${m[2]} days`,
  },
  {
    pattern: /^Đã xuất thành công (.+) dòng dữ liệu\.$/,
    replace: (m) => `Successfully exported ${m[1]} rows.`,
  },
  {
    pattern: /^Đang theo dõi bởi: (.+)$/,
    replace: (m) => `Watched by: ${m[1]}`,
  },
  {
    pattern: /^Kết nối thất bại: (.+)$/,
    replace: (m) => `Connection failed: ${m[1]}`,
  },
  {
    pattern: /^Tạo công việc thành công: (.+)$/,
    replace: (m) => `Task created successfully: ${m[1]}`,
  },
  {
    pattern: /^Tệp (.+) vượt quá dung lượng tối đa 10MB$/,
    replace: (m) => `File ${m[1]} exceeds the 10MB size limit`,
  },
  {
    pattern: /^File vượt quá giới hạn (.+)$/,
    replace: (m) => `File exceeds the ${m[1]} limit`,
  },
  {
    pattern: /^Kênh (.+) hiện chưa hỗ trợ OAuth tự động$/,
    replace: (m) => `Channel ${m[1]} does not currently support automatic OAuth`,
  },
  {
    pattern:
      /^Bạn có chắc muốn hủy liên kết tài khoản "(.+)"\? Các biểu mẫu hay tác vụ đồng bộ liên quan có thể bị ảnh hưởng\.$/,
    replace: (m) =>
      `Are you sure you want to unlink "${m[1]}"? Related forms or sync jobs may be affected.`,
  },
]

/**
 * Translates a Vietnamese toast, validation, or confirmation message into English when the active
 * locale is `"en"`. Returns the original text untouched in `"vi"` or if no mapping matches.
 *
 * @param message - Raw message string from a domain constant or toast call.
 * @param locale - Active UI locale.
 * @returns Localized message string.
 */
export function translateToastMessage(message: string, locale: SupportedLocale): string {
  if (locale === SUPPORTED_LOCALES.VI || !message) {
    return message
  }

  const exact = VI_TO_EN_MESSAGES.get(message)
  if (exact) {
    return exact
  }

  for (const { pattern, replace } of VI_TO_EN_DYNAMIC_PATTERNS) {
    const match = message.match(pattern)
    if (match) {
      return replace(match)
    }
  }

  return message
}
