import { LEAVE_SESSION_OPTIONS } from "@/components/attendance/attendance-ui.meta"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LEAVE_SESSION, REGIME_TYPE } from "@/config/entities/attendance.config"
import type { ISubmitApplicationFormState } from "@/hooks/application/use-submit-application-form"
import { useLocale } from "@/hooks/use-locale"

/** Props contract for `SubmitLeaveSpecificFields`. */
export interface ISubmitLeaveSpecificFieldsProps {
  form: ISubmitApplicationFormState
  setFormField: <K extends keyof ISubmitApplicationFormState>(
    k: K,
    v: ISubmitApplicationFormState[K],
  ) => void
  isSingleDay: boolean
  remainingPaidDays?: number
}

/**
 * Renders paid/unpaid leave regime controls, remaining balance hint, and
 * full-day/session/custom time selectors inside `SubmitApplicationModal`.
 *
 * @param props - Form state, typed setter, single-day flag, and optional remaining leave balance (`ISubmitLeaveSpecificFieldsProps`).
 */
export function SubmitLeaveSpecificFields({
  form,
  setFormField,
  isSingleDay,
  remainingPaidDays,
}: ISubmitLeaveSpecificFieldsProps) {
  const { t } = useLocale()

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          {t("leave:regime.label")}
        </label>
        <div className="grid grid-cols-2 gap-2">
          {([REGIME_TYPE.PAID, REGIME_TYPE.UNPAID] as const).map((regimeType) => (
            <Button
              key={regimeType}
              type="button"
              variant={form.leaveRegimeType === regimeType ? "default" : "outline"}
              onClick={() => {
                setFormField("leaveRegimeType", regimeType)
              }}
              className="h-10 rounded-full text-xs font-semibold"
            >
              {regimeType === REGIME_TYPE.PAID ? t("leave:regime.paid") : t("leave:regime.unpaid")}
            </Button>
          ))}
        </div>
        {remainingPaidDays !== undefined && form.leaveRegimeType === REGIME_TYPE.PAID ? (
          <p className="text-xs text-muted-foreground">
            {t("leave:balance.remaining")}:{" "}
            <span className="font-semibold text-foreground">
              {t("leave:balance.daysUnit", { count: remainingPaidDays })}
            </span>
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          {t("leave:session.label")}
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {LEAVE_SESSION_OPTIONS.map((option) => (
            <Button
              key={option.value}
              type="button"
              disabled={!isSingleDay && option.value !== LEAVE_SESSION.FULL_DAY}
              variant={
                (isSingleDay ? form.leaveSession : LEAVE_SESSION.FULL_DAY) === option.value
                  ? "default"
                  : "outline"
              }
              onClick={() => {
                setFormField("leaveSession", option.value)
              }}
              className="h-9 rounded-full text-xs font-medium"
            >
              {option.label}
            </Button>
          ))}
        </div>
        {isSingleDay && form.leaveSession === LEAVE_SESSION.CUSTOM ? (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Input
              type="time"
              value={form.leaveStartTime}
              onChange={(e) => {
                setFormField("leaveStartTime", e.target.value)
              }}
              aria-label={t("leave:session.customStart")}
            />
            <Input
              type="time"
              value={form.leaveEndTime}
              onChange={(e) => {
                setFormField("leaveEndTime", e.target.value)
              }}
              aria-label={t("leave:session.customEnd")}
            />
          </div>
        ) : null}
      </div>
    </>
  )
}
