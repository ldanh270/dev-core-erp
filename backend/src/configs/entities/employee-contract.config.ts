/** Supported employment contract types synchronized with the Prisma `ContractType` enum. */
export const CONTRACT_TYPES = ["TRIAL", "DEFINITE", "INDEFINITE", "SERVICE"] as const
export type IContractType = (typeof CONTRACT_TYPES)[number]

export const CONTRACT_TYPE = {
  TRIAL: "TRIAL",
  DEFINITE: "DEFINITE",
  INDEFINITE: "INDEFINITE",
  SERVICE: "SERVICE",
} as const
export const CONTRACT_STATUS_VALUES = [
  "DRAFT",
  "PENDING_SIGNATURE",
  "ACTIVE",
  "EXPIRED",
  "TERMINATED",
  "RENEWED",
] as const

export const CONTRACT_TYPE_LABELS: Record<IContractType, string> = {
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
export type IContractStatus = (typeof CONTRACT_STATUS)[keyof typeof CONTRACT_STATUS]

export const CONTRACT_STATUS_LABELS: Record<IContractStatus, string> = {
  DRAFT: "Bản nháp",
  PENDING_SIGNATURE: "Chờ ký",
  ACTIVE: "Đang hiệu lực",
  EXPIRED: "Hết hạn",
  TERMINATED: "Đã chấm dứt",
  RENEWED: "Đã gia hạn",
}

export const CONTRACT_STATUS_COLORS: Record<
  IContractStatus,
  "default" | "secondary" | "outline" | "destructive" | "success"
> = {
  DRAFT: "secondary",
  PENDING_SIGNATURE: "default",
  ACTIVE: "success",
  EXPIRED: "destructive",
  TERMINATED: "destructive",
  RENEWED: "outline",
}

export const CONTRACT_QUERY_KEYS = {
  LIST: ["contracts"] as const,
  DETAIL: ["contract-detail"] as const,
  EXPIRING: ["contracts-expiring"] as const,
  EMPLOYEE: ["employee-contracts"] as const,
} as const
