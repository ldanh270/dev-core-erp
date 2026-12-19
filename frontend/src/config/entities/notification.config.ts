import { i18n } from "@/i18n"

/**
 * Notification entity configuration for frontend.
 * Mirrors backend enums exactly in UPPER_SNAKE_CASE.
 */

export const NOTIFICATION_TYPE = {
  INFO: "INFO",
  SUCCESS: "SUCCESS",
  WARNING: "WARNING",
  ERROR: "ERROR",
  APPLICATION: "APPLICATION",
  TASK: "TASK",
  PAYROLL: "PAYROLL",
  SYSTEM: "SYSTEM",
} as const

export const NOTIFICATION_TYPES = [
  NOTIFICATION_TYPE.INFO,
  NOTIFICATION_TYPE.SUCCESS,
  NOTIFICATION_TYPE.WARNING,
  NOTIFICATION_TYPE.ERROR,
  NOTIFICATION_TYPE.APPLICATION,
  NOTIFICATION_TYPE.TASK,
  NOTIFICATION_TYPE.PAYROLL,
  NOTIFICATION_TYPE.SYSTEM,
] as const

export type NotificationType = (typeof NOTIFICATION_TYPES)[number]

export const NOTIFICATION_PRIORITY = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  URGENT: "URGENT",
} as const

export const NOTIFICATION_PRIORITIES = [
  NOTIFICATION_PRIORITY.LOW,
  NOTIFICATION_PRIORITY.MEDIUM,
  NOTIFICATION_PRIORITY.HIGH,
  NOTIFICATION_PRIORITY.URGENT,
] as const

export type NotificationPriority = (typeof NOTIFICATION_PRIORITIES)[number]

export const NOTIFICATION_LABELS: Record<NotificationType, string> = {
  get [NOTIFICATION_TYPE.INFO](): string {
    return i18n.t("chat:notifications.types.info")
  },
  get [NOTIFICATION_TYPE.SUCCESS](): string {
    return i18n.t("chat:notifications.types.success")
  },
  get [NOTIFICATION_TYPE.WARNING](): string {
    return i18n.t("chat:notifications.types.warning")
  },
  get [NOTIFICATION_TYPE.ERROR](): string {
    return i18n.t("chat:notifications.types.error")
  },
  get [NOTIFICATION_TYPE.APPLICATION](): string {
    return i18n.t("chat:notifications.types.application")
  },
  get [NOTIFICATION_TYPE.TASK](): string {
    return i18n.t("chat:notifications.types.task")
  },
  get [NOTIFICATION_TYPE.PAYROLL](): string {
    return i18n.t("chat:notifications.types.payroll")
  },
  get [NOTIFICATION_TYPE.SYSTEM](): string {
    return i18n.t("chat:notifications.types.system")
  },
}
