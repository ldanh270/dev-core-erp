import {
  APPLICATION_STATUS,
  APPLICATION_TYPES,
  LEAVE_TYPE,
} from "@/config/entities/attendance.config"
import { i18n } from "@/i18n"

import React from "react"

import {
  Calendar,
  CalendarClock,
  Clock,
  FileCheck2,
  FileX2,
  Gift,
  Hourglass,
  Laptop,
  Repeat2,
  UserMinus,
  UserPlus,
} from "lucide-react"

export const APP_TYPE_META: Record<
  string,
  {
    label: string
    icon: React.FC<{ size?: number; className?: string }>
    color: string
    bg: string
    border: string
    hint: string
  }
> = {
  [APPLICATION_TYPES.LEAVE.LABEL]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.leave.label")
    },
    icon: Calendar,
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200",
    get hint(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.leave.hint")
    },
  },
  [APPLICATION_TYPES.OVERTIME.LABEL]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.overtime.label")
    },
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    get hint(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.overtime.hint")
    },
  },
  [APPLICATION_TYPES.WORK_FROM_HOME.LABEL]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.workFromHome.label")
    },
    icon: Laptop,
    color: "text-sky-600",
    bg: "bg-sky-50",
    border: "border-sky-200",
    get hint(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.workFromHome.hint")
    },
  },
  [APPLICATION_TYPES.SHIFT_SWAP.LABEL]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.shiftSwap.label")
    },
    icon: Repeat2,
    color: "text-teal-600",
    bg: "bg-teal-50",
    border: "border-teal-200",
    get hint(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.shiftSwap.hint")
    },
  },
  [APPLICATION_TYPES.LATE_EARLY.LABEL]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.lateEarly.label")
    },
    icon: CalendarClock,
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-200",
    get hint(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.lateEarly.hint")
    },
  },
  [APPLICATION_TYPES.RESIGNATION.LABEL]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.resignation.label")
    },
    icon: UserMinus,
    color: "text-slate-600",
    bg: "bg-slate-100",
    border: "border-slate-200",
    get hint(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.resignation.hint")
    },
  },
  [APPLICATION_TYPES.FORGOT_CARD.LABEL]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.forgotCard.label")
    },
    icon: FileCheck2,
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary/20",
    get hint(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.forgotCard.hint")
    },
  },
  [APPLICATION_TYPES.REGIME.LABEL]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.regime.label")
    },
    icon: Gift,
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary/20",
    get hint(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.regime.hint")
    },
  },
  [APPLICATION_TYPES.RECRUITMENT.LABEL]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.recruitment.label")
    },
    icon: UserPlus,
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary/20",
    get hint(): string {
      return i18n.t("attendance:recordsSummary.meta.appTypes.recruitment.hint")
    },
  },
}

export const STATUS_META: Record<
  string,
  {
    label: string
    color: string
    bg: string
    border: string
    icon: React.FC<{ size?: number }>
  }
> = {
  [APPLICATION_STATUS.PENDING]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appStatuses.pending")
    },
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: Hourglass,
  },
  [APPLICATION_STATUS.PARTNER_PENDING]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appStatuses.partnerPending")
    },
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: Hourglass,
  },
  [APPLICATION_STATUS.APPROVED]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appStatuses.approved")
    },
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    icon: FileCheck2,
  },
  [APPLICATION_STATUS.REJECTED]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appStatuses.rejected")
    },
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
    icon: FileX2,
  },
  [APPLICATION_STATUS.CANCELLED]: {
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.appStatuses.cancelled")
    },
    color: "text-slate-500",
    bg: "bg-slate-50",
    border: "border-slate-200",
    icon: FileX2,
  },
}

/** Correct leave type values matching backend LEAVE_TYPE_VALUES enum */
export const LEAVE_TYPE_OPTIONS = [
  {
    value: LEAVE_TYPE.ANNUAL_LEAVE,
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.leaveTypes.annualLeave")
    },
  },
  {
    value: LEAVE_TYPE.SICK_LEAVE,
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.leaveTypes.sickLeave")
    },
  },
  {
    value: LEAVE_TYPE.MATERNITY_LEAVE,
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.leaveTypes.maternityLeave")
    },
  },
  {
    value: LEAVE_TYPE.BEREAVEMENT_LEAVE,
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.leaveTypes.bereavementLeave")
    },
  },
  {
    value: LEAVE_TYPE.MARRIAGE_LEAVE,
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.leaveTypes.marriageLeave")
    },
  },
  {
    value: LEAVE_TYPE.UNPAID_LEAVE,
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.leaveTypes.unpaidLeave")
    },
  },
  {
    value: LEAVE_TYPE.OTHER,
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.leaveTypes.other")
    },
  },
] as const

export const REGIME_TYPE_OPTIONS = [
  {
    value: "paid",
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.regimeTypes.paid")
    },
  },
  {
    value: "unpaid",
    get label(): string {
      return i18n.t("attendance:recordsSummary.meta.regimeTypes.unpaid")
    },
  },
] as const

/** Resolves a localized display label for an attendance record status code. */
export function getAttendanceStatusLabel(status: string): string {
  switch (status) {
    case "ON_TIME":
      return i18n.t("attendance:recordsSummary.attendanceStatus.onTime")
    case "LATE":
      return i18n.t("attendance:recordsSummary.attendanceStatus.late")
    case "EARLY_LEAVE":
      return i18n.t("attendance:recordsSummary.attendanceStatus.earlyLeave")
    case "ABSENT":
      return i18n.t("attendance:recordsSummary.attendanceStatus.absent")
    case "OVERTIME":
      return i18n.t("attendance:recordsSummary.attendanceStatus.overtime")
    default:
      return status
  }
}
