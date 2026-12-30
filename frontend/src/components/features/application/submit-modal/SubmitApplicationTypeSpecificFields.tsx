import { SubmitLeaveSpecificFields } from "@/components/features/application/submit-modal/SubmitLeaveSpecificFields"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { ISubmitApplicationFormState } from "@/hooks/application/use-submit-application-form"
import { useLocale } from "@/hooks/use-locale"

/** Props contract for `SubmitApplicationTypeSpecificFields`. */
export interface ISubmitApplicationTypeSpecificFieldsProps {
  selectedType: string
  form: ISubmitApplicationFormState
  setFormField: <K extends keyof ISubmitApplicationFormState>(
    k: K,
    v: ISubmitApplicationFormState[K],
  ) => void
  isSingleDay: boolean
  remainingPaidDays?: number
}

/**
 * Renders the type-specific form controls (leave, overtime, late/early, shift
 * swap, or work-from-home) inside `SubmitApplicationModal`.
 *
 * @param props - Active type, form state, typed setter, single-day flag, and optional leave balance (`ISubmitApplicationTypeSpecificFieldsProps`).
 */
export function SubmitApplicationTypeSpecificFields({
  selectedType,
  form,
  setFormField,
  isSingleDay,
  remainingPaidDays,
}: ISubmitApplicationTypeSpecificFieldsProps) {
  const { t } = useLocale()

  if (selectedType === APPLICATION_TYPES.LEAVE.LABEL) {
    return (
      <SubmitLeaveSpecificFields
        form={form}
        setFormField={setFormField}
        isSingleDay={isSingleDay}
        remainingPaidDays={remainingPaidDays}
      />
    )
  }

  if (selectedType === APPLICATION_TYPES.OVERTIME.LABEL) {
    return (
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          {t("application:submitModal.shiftIdRequired")}
        </label>
        <Input
          required
          placeholder={t("application:submitModal.shiftIdPlaceholder")}
          value={form.employeeShiftId}
          onChange={(e) => {
            setFormField("employeeShiftId", e.target.value)
          }}
          className="font-mono bg-background"
        />
      </div>
    )
  }

  if (selectedType === APPLICATION_TYPES.LATE_EARLY.LABEL) {
    return (
      <>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("application:submitModal.shiftIdRequired")}
          </label>
          <Input
            required
            placeholder={t("application:submitModal.shiftIdPlaceholder")}
            value={form.employeeShiftId}
            onChange={(e) => {
              setFormField("employeeShiftId", e.target.value)
            }}
            className="font-mono bg-background"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("application:submitModal.lateEarlyTypeRequired")}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {([true, false] as const).map((isLate) => (
              <Button
                key={String(isLate)}
                type="button"
                variant={form.isLate === isLate ? "default" : "outline"}
                onClick={() => {
                  setFormField("isLate", isLate)
                }}
                className="rounded-full h-10 text-xs font-semibold"
              >
                {isLate
                  ? t("application:submitModal.lateArrival")
                  : t("application:submitModal.earlyLeave")}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("application:submitModal.durationMinutesRequired")}
          </label>
          <Input
            type="number"
            required
            min={1}
            max={480}
            value={form.durationMinutes}
            onChange={(e) => {
              setFormField("durationMinutes", Number(e.target.value))
            }}
            className="bg-background"
          />
        </div>
      </>
    )
  }

  if (selectedType === APPLICATION_TYPES.SHIFT_SWAP.LABEL) {
    return (
      <>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("application:submitModal.yourShiftIdRequired")}
          </label>
          <Input
            required
            placeholder={t("application:submitModal.shiftIdPlaceholder")}
            value={form.employeeShiftId}
            onChange={(e) => {
              setFormField("employeeShiftId", e.target.value)
            }}
            className="font-mono bg-background"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("application:submitModal.peerEmployeeIdOptional")}
          </label>
          <Input
            placeholder={t("application:submitModal.peerEmployeeIdPlaceholder")}
            value={form.swapWithEmployeeId}
            onChange={(e) => {
              setFormField("swapWithEmployeeId", e.target.value)
            }}
            className="font-mono bg-background"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {t("application:submitModal.peerShiftIdOptional")}
          </label>
          <Input
            placeholder={t("application:submitModal.peerShiftIdPlaceholder")}
            value={form.swapWithShiftId}
            onChange={(e) => {
              setFormField("swapWithShiftId", e.target.value)
            }}
            className="font-mono bg-background"
          />
        </div>
      </>
    )
  }

  if (selectedType === APPLICATION_TYPES.WORK_FROM_HOME.LABEL) {
    return (
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          {t("application:submitModal.workLocationLabel")}
        </label>
        <Input
          placeholder={t("application:submitModal.workLocationPlaceholder")}
          value={form.location}
          onChange={(e) => {
            setFormField("location", e.target.value)
          }}
          className="bg-background"
        />
      </div>
    )
  }

  return null
}
