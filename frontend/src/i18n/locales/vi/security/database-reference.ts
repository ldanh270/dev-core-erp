import type { DeepStringRecord } from "../common"

/** Vietnamese dictionary for system database reference and ERD viewer. */
export const viSecurityDatabaseReference = {
  page: {
    title: "Database Schema Reference",
    description: "Tra cứu lược đồ cơ sở dữ liệu và sơ đồ quan hệ thực thể (ERD).",
    searchPlaceholder: "Tìm tên bảng, cột, mô tả...",
    emptyTitle: "Không tìm thấy bảng",
    emptyDescription: "Thử từ khóa khác hoặc bỏ bộ lọc phân hệ.",
  },
  header: {
    tabs: {
      tables: "Danh sách bảng",
      diagram: "Sơ đồ ERD",
    },
    metrics: {
      tables: "Bảng",
      columns: "Cột",
      relations: "Quan hệ",
      enums: "Enums",
    },
    backToErp: "Vào ERP",
  },
  modules: {
    all: "Tất cả",
    hrm: "Nhân sự",
    attendance: "Chấm công",
    payroll: "Tiền lương",
    project: "Dự án",
    recruitment: "Tuyển dụng",
    security: "Bảo mật",
    system: "Hệ thống",
  },
  table: {
    headers: {
      model: "Model / Bảng",
      module: "Phân hệ",
      columnsCount: "Số cột",
      indexesCount: "Indexes",
      description: "Mô tả nghiệp vụ",
      relations: "Quan hệ liên kết",
    },
    detailButton: "Chi tiết",
    viewDetailAriaLabel: "Xem chi tiết bảng {{name}}",
    moreRelationsTitle: "Xem thêm {{count}} quan hệ liên kết khác trong chi tiết bảng",
    moreRelationsAriaLabel: "Xem thêm {{count}} quan hệ",
  },
  erd: {
    sectionAriaLabel: "Sơ đồ quan hệ cơ sở dữ liệu",
    emptyFilter: "Không có bảng phù hợp với bộ lọc hiện tại.",
    controls: {
      moduleLabel: "Phân hệ",
      allModules: "Tất cả phân hệ",
      tableCount: "{{count}} bảng",
      crossModuleLabel: "FK liên phân hệ",
      crossModuleAriaLabel: "Hiển thị khóa ngoại liên phân hệ",
      zoomOutAriaLabel: "Thu nhỏ sơ đồ",
      zoomInAriaLabel: "Phóng to sơ đồ",
      fitScreen: "Fit màn hình",
      resetLayout: "Sắp xếp lại",
      fullscreen: "Toàn màn hình",
      exitFullscreen: "Thu nhỏ",
      enterFullscreenAriaLabel: "Mở toàn màn hình",
      exitFullscreenAriaLabel: "Thoát toàn màn hình",
    },
    legend: {
      externalTable: "Bảng ngoài phân hệ",
      crossModuleFk: "FK liên phân hệ",
      shortcuts:
        "Kéo bảng để sắp xếp · Kéo nền để pan · Shift + cuộn ngang · Ctrl + cuộn trong sơ đồ để zoom · F toàn màn hình",
    },
    node: {
      primaryBadge: "Chính",
      columnCount: "{{count}} cột",
    },
  },
  sheet: {
    modelMapping: "Model: {{model}} · Bảng CSDL: {{dbTable}}",
    actions: {
      viewOnErd: "Xem trên ERD",
      copyMetadata: "Sao chép metadata",
      copied: "Đã sao chép",
    },
    metrics: {
      columns: "Số cột",
      indexes: "Chỉ mục (Indexes)",
      outgoingRelations: "Khóa ngoại đi",
      incomingRelations: "Bảng tham chiếu đến",
    },
    columns: {
      title: "Danh sách cột",
      subtitle: "{{count}} trường theo schema đã sinh",
      headers: {
        name: "Tên cột",
        type: "Kiểu dữ liệu",
        constraints: "Ràng buộc / mặc định",
        referencedBy: "Được tham chiếu bởi",
        description: "Mô tả",
      },
      primaryKeyAriaLabel: "Khóa chính (PK)",
      foreignKeyAriaLabel: "Khóa ngoại (FK)",
      enumLabel: "Enum: {{name}}",
      defaultValue: "Mặc định: {{value}}",
    },
    indexes: {
      title: "Chỉ Mục & Khóa (Indexes - {{count}})",
      headers: {
        name: "Tên chỉ mục",
        columns: "Các cột tham gia",
        type: "Loại Index",
      },
      empty: "Không có index.",
      types: {
        primary: "Primary",
        unique: "Unique",
        standard: "Standard",
      },
    },
  },
  toasts: {
    copySuccess: "Đã sao chép metadata bảng.",
    copyError: "Không thể sao chép metadata. Hãy kiểm tra quyền truy cập clipboard.",
    fullscreenError: "Không thể mở toàn màn hình. Hãy kiểm tra quyền của trình duyệt.",
  },
} as const

export type SecurityDatabaseReferenceDictionary = DeepStringRecord<
  typeof viSecurityDatabaseReference
>
