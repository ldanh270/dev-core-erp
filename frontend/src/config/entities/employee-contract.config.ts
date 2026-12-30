import { i18n } from "@/i18n"

/** Employment contract types synchronized with the backend Prisma `ContractType` enum. */
export const CONTRACT_TYPES = ["TRIAL", "DEFINITE", "INDEFINITE", "SERVICE"] as const
export type ContractType = (typeof CONTRACT_TYPES)[number]

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  get TRIAL(): string {
    return i18n.t("employees:contractsInsurance.contractTypes.trial")
  },
  get DEFINITE(): string {
    return i18n.t("employees:contractsInsurance.contractTypes.definite")
  },
  get INDEFINITE(): string {
    return i18n.t("employees:contractsInsurance.contractTypes.indefinite")
  },
  get SERVICE(): string {
    return i18n.t("employees:contractsInsurance.contractTypes.service")
  },
}

/** Resolves the localized display label for a contract type enum value via i18n. */
export function getContractTypeLabel(type: ContractType | string): string {
  switch (type) {
    case "TRIAL":
      return CONTRACT_TYPE_LABELS.TRIAL
    case "DEFINITE":
      return CONTRACT_TYPE_LABELS.DEFINITE
    case "INDEFINITE":
      return CONTRACT_TYPE_LABELS.INDEFINITE
    case "SERVICE":
      return CONTRACT_TYPE_LABELS.SERVICE
    default:
      return type
  }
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
  get DRAFT(): string {
    return i18n.t("employees:contractsInsurance.contractStatuses.draft")
  },
  get PENDING_SIGNATURE(): string {
    return i18n.t("employees:contractsInsurance.contractStatuses.pendingSignature")
  },
  get ACTIVE(): string {
    return i18n.t("employees:contractsInsurance.contractStatuses.active")
  },
  get EXPIRED(): string {
    return i18n.t("employees:contractsInsurance.contractStatuses.expired")
  },
  get TERMINATED(): string {
    return i18n.t("employees:contractsInsurance.contractStatuses.terminated")
  },
  get RENEWED(): string {
    return i18n.t("employees:contractsInsurance.contractStatuses.renewed")
  },
}

/** Resolves the localized display label for a contract status enum value via i18n. */
export function getContractStatusLabel(status: ContractStatus | string): string {
  switch (status) {
    case CONTRACT_STATUS.DRAFT:
      return CONTRACT_STATUS_LABELS.DRAFT
    case CONTRACT_STATUS.PENDING_SIGNATURE:
      return CONTRACT_STATUS_LABELS.PENDING_SIGNATURE
    case CONTRACT_STATUS.ACTIVE:
      return CONTRACT_STATUS_LABELS.ACTIVE
    case CONTRACT_STATUS.EXPIRED:
      return CONTRACT_STATUS_LABELS.EXPIRED
    case CONTRACT_STATUS.TERMINATED:
      return CONTRACT_STATUS_LABELS.TERMINATED
    case CONTRACT_STATUS.RENEWED:
      return CONTRACT_STATUS_LABELS.RENEWED
    default:
      return status
  }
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

/** Maps a contract status enum value to its semantic badge/pill visual variant. */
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
