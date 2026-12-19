import type { DeepStringRecord } from "../common"

/** Vietnamese dictionary for Project domain hooks (toasts, validation, dialogs, filters). */
export const viProjectHooks = {
  member: {
    selectEmployeeRequired: "Vui lòng chọn nhân viên",
    addSuccess: "Thêm thành viên vào dự án thành công",
    updateSuccess: "Cập nhật thành viên thành công",
    removeSuccess: "Đã xóa thành viên khỏi dự án",
    removeFallbackName: "thành viên này",
    removeConfirmTitle: "Xóa thành viên khỏi dự án",
    removeConfirmDescription: "Bạn có chắc chắn muốn xóa thành viên {{name}} ra khỏi dự án này?",
  },
  projectForm: {
    nameRequired: "Vui lòng nhập tên dự án",
    startAfterEnd: "Ngày bắt đầu không được lớn hơn ngày kết thúc dự kiến",
    updateSuccess: "Cập nhật thông tin dự án thành công",
    trackerRequired: "Vui lòng chọn ít nhất 1 loại yêu cầu.",
    selectProjectToView: "Vui lòng chọn một dự án để xem chi tiết",
  },
  list: {
    allTab: "Tất cả",
    defaultTrackerFeature: "Tính năng (feature)",
    defaultTrackerBug: "Lỗi (bug)",
    defaultTrackerSupport: "Hỗ trợ (support)",
  },
  gantt: {
    autoAppliedQuery: "Đã tự động áp dụng truy vấn: {{name}}",
    saveQuerySuccess: "Đã lưu truy vấn thành công",
    deleteQuerySuccess: "Đã xóa truy vấn thành công",
    applyQuerySuccess: "Đã áp dụng truy vấn: {{name}}",
    invalidQueryData: "Dữ liệu truy vấn không hợp lệ",
    readQueryFailed: "Không thể đọc dữ liệu truy vấn đã lưu",
    updateTaskSuccess: "Đã cập nhật công việc",
    childStartBeforeParent:
      "Ngày bắt đầu của công việc con không được trước ngày bắt đầu của công việc cha ({{date}})",
    childDueAfterParent:
      "Hạn hoàn thành của công việc con không được sau hạn hoàn thành của công việc cha ({{date}})",
    parentMustCoverChildStart:
      'Khoảng thời gian công việc cha phải bao trùm công việc con "{{title}}" (bắt đầu {{date}})',
    parentMustCoverChildDue:
      'Khoảng thời gian công việc cha phải bao trùm công việc con "{{title}}" (hạn hoàn thành {{date}})',
    filtersApplied: "Đã áp dụng bộ lọc và dòng thời gian",
    filtersReset: "Đã khôi phục bộ lọc mặc định",
    quickAssignedToMe: "Đã áp dụng: Công việc phân công cho tôi",
    quickReported: "Đã áp dụng: Công việc do tôi tạo",
    quickUpdated: "Đã áp dụng: Công việc được cập nhật gần đây",
    quickWatched: "Đã áp dụng: Công việc tôi quan tâm",
  },
  kanban: {
    taskMoved: "Đã di chuyển công việc",
    backwardTransitionBlocked:
      "Công việc đang thực hiện không thể chuyển ngược lại về cần làm theo quy trình",
    columnsReordered: "Đã cập nhật thứ tự các cột",
    columnCreated: "Đã tạo cột trạng thái mới",
    columnUpdated: "Đã cập nhật trạng thái",
    columnDeleted: "Đã xóa cột trạng thái",
  },
  logTime: {
    hoursPositiveRequired: "Số giờ phải lớn hơn 0",
    genericError: "Đã xảy ra lỗi",
    hoursRequired: "Vui lòng nhập số giờ làm việc",
  },
  taskForm: {
    estimateNonNegative: "Thời gian ước tính phải là một số không âm",
    createSuccess: "Tạo công việc thành công: {{title}}",
    createFailed: "Tạo công việc thất bại",
    titleRequired: "Vui lòng nhập tiêu đề",
    editTitleRequired: "Vui lòng nhập tiêu đề công việc",
    updateSuccess: "Cập nhật công việc thành công",
    startAfterDue: "Ngày bắt đầu không được sau hạn hoàn thành",
    selectTaskToView: "Vui lòng chọn một công việc để xem chi tiết",
    deleteConfirmTitle: "Xóa công việc",
    deleteConfirmDescription: "Bạn có chắc chắn muốn xóa công việc này không?",
  },
  capacityCopilot: {
    backtestTitle: "Tuần đối chiếu (Backtest)",
    currentTitle: "Tuần hiện tại",
    forecastTitle: "Tuần dự đoán (Forecast)",
    backtestDescription:
      "Đang xem tuần cũ để đối chiếu dữ liệu lịch sử, không dùng để chốt tiến độ tuần tới.",
    currentDescription: "Đang xem tuần hiện tại để theo dõi rủi ro năng lực đang diễn ra.",
    forecastDescription:
      "Đang dự đoán tuần kế tiếp/tương lai để Admin/PM thống nhất tiến độ với khách hàng.",
  },
  positionRules: {
    memberFallback: "nhân sự này",
    removeConfirmTitle: "Bỏ thành viên khỏi vai trò",
    removeConfirmDescription: "Bạn có chắc chắn muốn bỏ {{name}} ra khỏi vai trò {{role}}?",
    removeSuccess: "Đã xóa nhân sự khỏi vai trò",
    removeError: "Không thể bỏ nhân sự khỏi vai trò",
    selectMemberRequired: "Vui lòng chọn nhân sự",
    invalidMember: "Nhân sự không hợp lệ",
    memberGenericFallback: "thành viên",
    assignSuccess: "Đã chuyển vai trò của {{name}} sang {{role}}",
    actionFailed: "Thao tác thất bại",
    roleFieldsRequired: "Vui lòng điền đầy đủ thông tin vai trò",
    cannotDeleteLeader: "Không thể xóa vai trò Trưởng nhóm mặc định",
    roleFallback: "vai trò này",
    deleteRoleConfirmTitle: "Xác nhận xóa vai trò",
    deleteRoleConfirmDescription:
      'Bạn có chắc chắn muốn xóa vai trò "{{name}}"? Thành viên của vai trò này sẽ được chuyển sang Lập trình viên.',
    unknownRole: "Không xác định",
    roleMissingTracker:
      'Vai trò "{{name}}" chưa chọn loại yêu cầu nào. Vui lòng chọn ít nhất 1 loại yêu cầu.',
    saveRulesSuccess: "Lưu cấu hình phân quyền thành công",
    saveRulesFailed: "Lưu cấu hình thất bại",
  },
  roles: {
    createSuccess: "Đã thêm vai trò dự án mới",
    updateSuccess: "Đã cập nhật vai trò dự án",
    deleteSuccess: "Đã xóa vai trò dự án",
  },
  trackers: {
    createSuccess: "Đã thêm loại yêu cầu mới",
    updateSuccess: "Đã cập nhật loại yêu cầu",
    deleteSuccess: "Đã xóa loại yêu cầu",
  },
  spentTime: {
    rejectPlaceholder: "Nhập lý do từ chối...",
    rejectConfirm: "Từ chối",
  },
  ai: {
    generateFailed: "Không thể sinh công việc tự động. Vui lòng kiểm tra API Key hoặc thử lại sau.",
    selectAtLeastOneTask: "Vui lòng chọn ít nhất 1 công việc để tạo.",
    createTasksSuccess: "Đã tạo thành công {{count}} công việc mới bằng AI!",
    createTasksError: "Lỗi khi tạo công việc. Một số công việc có thể chưa được lưu.",
    assigneeSuggestionsFailed: "Không thể tải gợi ý từ AI. Vui lòng thử lại sau.",
  },
  review: {
    statusUpdated: "Đã cập nhật trạng thái công việc",
    rejectionReasonRequired: "Vui lòng nhập lý do yêu cầu sửa đổi công việc",
  },
} as const

export type ProjectHooksDictionary = DeepStringRecord<typeof viProjectHooks>
