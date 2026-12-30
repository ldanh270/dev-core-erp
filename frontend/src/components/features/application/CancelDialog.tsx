import { APP_TYPE_META } from "@/components/attendance/attendance-ui.meta"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IApplication } from "@/lib/api/application.api"

import { AlertTriangle } from "lucide-react"

/** Props for the application cancellation confirmation dialog. */
export interface ICancelDialogProps {
  app: IApplication
  onCancel: () => void
  onConfirm: () => void
  isLoading: boolean
}

function resolveAppTypeMeta(type: string) {
  switch (type) {
    case APPLICATION_TYPES.OVERTIME.LABEL:
      return APP_TYPE_META.OVERTIME
    case APPLICATION_TYPES.WORK_FROM_HOME.LABEL:
      return APP_TYPE_META.WORK_FROM_HOME
    case APPLICATION_TYPES.SHIFT_SWAP.LABEL:
      return APP_TYPE_META.SHIFT_SWAP
    case APPLICATION_TYPES.LATE_EARLY.LABEL:
      return APP_TYPE_META.LATE_EARLY
    case APPLICATION_TYPES.RESIGNATION.LABEL:
      return APP_TYPE_META.RESIGNATION
    case APPLICATION_TYPES.FORGOT_CARD.LABEL:
      return APP_TYPE_META.FORGOT_CARD
    case APPLICATION_TYPES.REGIME.LABEL:
      return APP_TYPE_META.REGIME
    case APPLICATION_TYPES.RECRUITMENT.LABEL:
      return APP_TYPE_META.RECRUITMENT
    case APPLICATION_TYPES.LEAVE.LABEL:
    default:
      return APP_TYPE_META.LEAVE
  }
}

export function CancelDialog({ app, onCancel, onConfirm, isLoading }: ICancelDialogProps) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  const typeMeta = resolveAppTypeMeta(app.type)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-background w-full max-w-sm rounded-2xl shadow-2xl p-6 flex flex-col gap-5">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="size-12  rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-500 mb-1">
            <AlertTriangle size={22} />
          </div>
          <h3 className="text-base font-bold text-slate-800">
            {t("application:dialogs.cancel.title")}
          </h3>
          <p className="text-sm text-slate-500">
            {t("application:dialogs.cancel.descriptionPrefix")}{" "}
            <strong className={typeMeta.color}>{typeMeta.label}</strong>{" "}
            {t("application:dialogs.cancel.descriptionFrom", {
              date: new Date(app.startDate).toLocaleDateString(dateLocale),
            })}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 border border-slate-200 rounded-full text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            {t("application:dialogs.cancel.noAction")}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white rounded-full text-sm font-bold transition-colors"
          >
            {isLoading
              ? t("application:dialogs.cancel.cancelling")
              : t("application:dialogs.cancel.confirmAction")}
          </button>
        </div>
      </div>
    </div>
  )
}
