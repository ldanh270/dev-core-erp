import { DatePicker } from "@/components/common"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"

/** Props accepted by `CommonDateFields`. */
export interface ICommonDateFieldsProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  showDatePastError: boolean
  showDateFutureError: boolean
  isEndDateBeforeStart: boolean
}

const START_DATE_LABELS = new Map<string, string>([
  [APPLICATION_TYPES.OVERTIME.LABEL, "Ngày tăng ca"],
  [APPLICATION_TYPES.SHIFT_SWAP.LABEL, "Ngày ca của bạn"],
  [APPLICATION_TYPES.LATE_EARLY.LABEL, "Ngày làm việc"],
  [APPLICATION_TYPES.FORGOT_CARD.LABEL, "Ngày làm việc"],
  [APPLICATION_TYPES.WORK_FROM_HOME.LABEL, "Ngày làm việc từ xa"],
  [APPLICATION_TYPES.RESIGNATION.LABEL, "Ngày thôi việc"],
  [APPLICATION_TYPES.REGIME.LABEL, "Ngày bắt đầu áp dụng"],
])

const SINGLE_DAY_TYPES: readonly string[] = [
  APPLICATION_TYPES.OVERTIME.LABEL,
  APPLICATION_TYPES.SHIFT_SWAP.LABEL,
  APPLICATION_TYPES.LATE_EARLY.LABEL,
  APPLICATION_TYPES.WORK_FROM_HOME.LABEL,
  APPLICATION_TYPES.RESIGNATION.LABEL,
  APPLICATION_TYPES.FORGOT_CARD.LABEL,
]

/** Shared start/end date picker fields rendered for non-leave application types. */
export function CommonDateFields({
  type,
  form,
  set,
  showDatePastError,
  showDateFutureError,
  isEndDateBeforeStart,
}: ICommonDateFieldsProps) {
  const startLabel = START_DATE_LABELS.get(type) ?? "Ngày bắt đầu"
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
          placeholder="Chọn ngày..."
          size="sm"
        />
        {showDatePastError && (
          <span className="text-xs text-destructive">Thời gian không được ở quá khứ</span>
        )}
        {showDateFutureError && (
          <span className="text-xs text-destructive">Thời gian không được ở tương lai</span>
        )}
      </div>

      {!hideEndDate && (
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">
            {type === APPLICATION_TYPES.REGIME.LABEL ? "Ngày kết thúc chế độ" : "Ngày kết thúc"}
          </label>
          <DatePicker
            value={form.endDate || null}
            minDate={form.startDate}
            onChange={(val) => {
              set("endDate", val || "")
            }}
            placeholder="Chọn ngày kết thúc..."
            size="sm"
          />
          {isEndDateBeforeStart && (
            <span className="text-xs text-destructive">
              Ngày kết thúc không được nhỏ hơn ngày bắt đầu
            </span>
          )}
        </div>
      )}
    </>
  )
}
