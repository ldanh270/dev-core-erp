export const CONTRACT_TYPES = ["TRIAL", "DEFINITE", "INDEFINITE", "SERVICE"] as const
export type ContractType = (typeof CONTRACT_TYPES)[number]

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  TRIAL: "Thử việc",
  DEFINITE: "Có thời hạn",
  INDEFINITE: "Không thời hạn",
  SERVICE: "Hợp đồng dịch vụ",
}

export const CONTRACT_STATUS = {
  DRAFT: "DRAFT",
  PENDING_SIGNATURE: "PENDING_SIGNATURE",
  ACTIVE: "ACTIVE",
  EXPIRED: "EXPIRED",
  TERMINATED: "TERMINATED",
  RENEWED: "RENEWED",
} as const
export type ContractStatus = (typeof CONTRACT_STATUS)[keyof typeof CONTRACT_STATUS]

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  DRAFT: "Bản nháp",
  PENDING_SIGNATURE: "Chờ ký",
  ACTIVE: "Đang hiệu lực",
  EXPIRED: "Hết hạn",
  TERMINATED: "Đã chấm dứt",
  RENEWED: "Đã gia hạn",
}

export const CONTRACT_STATUS_COLORS: Record<
  ContractStatus,
  "default" | "secondary" | "outline" | "destructive" | "success"
> = {
  DRAFT: "secondary",
  PENDING_SIGNATURE: "default",
  ACTIVE: "success",
  EXPIRED: "destructive",
  TERMINATED: "destructive",
  RENEWED: "outline",
}

export type ContractStatusVariant = "success" | "warning" | "danger" | "info" | "neutral"

export function getContractStatusVariant(status: string): ContractStatusVariant {
  switch (status) {
    case CONTRACT_STATUS.ACTIVE:
      return "success"
    case CONTRACT_STATUS.PENDING_SIGNATURE:
      return "warning"
    case CONTRACT_STATUS.DRAFT:
      return "info"
    case CONTRACT_STATUS.EXPIRED:
    case CONTRACT_STATUS.TERMINATED:
      return "danger"
    case CONTRACT_STATUS.RENEWED:
      return "neutral"
    default:
      return "neutral"
  }
}

export const CONTRACT_QUERY_KEYS = {
  LIST: ["contracts"] as const,
  DETAIL: ["contract-detail"] as const,
  EXPIRING: ["contracts-expiring"] as const,
  EMPLOYEE: (id: string) => ["employee-contracts", id] as const,
} as const
