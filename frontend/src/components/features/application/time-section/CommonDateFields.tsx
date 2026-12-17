import { DatePicker } from "@/components/common"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"
import { useLocale } from "@/hooks/use-locale"

/** Props accepted by `CommonDateFields`. */
export interface ICommonDateFieldsProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  showDatePastError: boolean
  showDateFutureError: boolean
  isEndDateBeforeStart: boolean
}

const SINGLE_DAY_TYPES: readonly string[] = [
  APPLICATION_TYPES.OVERTIME.LABEL,
  APPLICATION_TYPES.SHIFT_SWAP.LABEL,
  APPLICATION_TYPES.LATE_EARLY.LABEL,
  APPLICATION_TYPES.WORK_FROM_HOME.LABEL,
  APPLICATION_TYPES.RESIGNATION.LABEL,
  APPLICATION_TYPES.FORGOT_CARD.LABEL,
]

function getStartDateLabel(type: string, t: ReturnType<typeof useLocale>["t"]): string {
  switch (type) {
    case APPLICATION_TYPES.OVERTIME.LABEL:
      return t("application:createPage.timeSection.dateFields.overtimeDate")
    case APPLICATION_TYPES.SHIFT_SWAP.LABEL:
      return t("application:createPage.timeSection.dateFields.yourShiftDate")
    case APPLICATION_TYPES.LATE_EARLY.LABEL:
    case APPLICATION_TYPES.FORGOT_CARD.LABEL:
      return t("application:createPage.timeSection.dateFields.workDate")
    case APPLICATION_TYPES.WORK_FROM_HOME.LABEL:
      return t("application:createPage.timeSection.dateFields.remoteWorkDate")
    case APPLICATION_TYPES.RESIGNATION.LABEL:
      return t("application:createPage.timeSection.dateFields.resignationDate")
    case APPLICATION_TYPES.REGIME.LABEL:
      return t("application:createPage.timeSection.dateFields.regimeStartDate")
    default:
      return t("application:createPage.timeSection.dateFields.startDate")
  }
}

/** Shared start/end date picker fields rendered for non-leave application types. */
export function CommonDateFields({
  type,
  form,
  set,
  showDatePastError,
  showDateFutureError,
  isEndDateBeforeStart,
}: ICommonDateFieldsProps) {
  const { t } = useLocale()
  const startLabel = getStartDateLabel(type, t)
  const hideEndDate = SINGLE_DAY_TYPES.includes(type)

  return (
    <>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">{startLabel}</label>
        <DatePicker
          value={form.startDate || null}
          onChange={(val) => {
            set("startDate", val || "")
          }}
          placeholder={t("application:createPage.timeSection.dateFields.selectDatePlaceholder")}
          size="sm"
        />
        {showDatePastError && (
          <span className="text-xs text-destructive">
            {t("application:createPage.timeSection.dateFields.pastDateError")}
          </span>
        )}
        {showDateFutureError && (
          <span className="text-xs text-destructive">
            {t("application:createPage.timeSection.dateFields.futureDateError")}
          </span>
        )}
      </div>

      {!hideEndDate && (
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">
            {type === APPLICATION_TYPES.REGIME.LABEL
              ? t("application:createPage.timeSection.dateFields.regimeEndDate")
              : t("application:createPage.timeSection.dateFields.endDate")}
          </label>
          <DatePicker
            value={form.endDate || null}
            minDate={form.startDate}
            onChange={(val) => {
              set("endDate", val || "")
            }}
            placeholder={t(
              "application:createPage.timeSection.dateFields.selectEndDatePlaceholder",
            )}
            size="sm"
          />
          {isEndDateBeforeStart && (
            <span className="text-xs text-destructive">
              {t("application:createPage.timeSection.dateFields.endBeforeStartError")}
            </span>
          )}
        </div>
      )}
    </>
  )
}
