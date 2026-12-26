import { APP_TYPE_META, LEAVE_SESSION_OPTIONS } from "@/components/attendance/attendance-ui.meta"
import { DatePicker } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { APPLICATION_TYPES, LEAVE_SESSION, REGIME_TYPE } from "@/config/entities/attendance.config"
import { ROUTES } from "@/config/routes.config"
import {
  type ISubmitApplicationFormState,
  useSubmitApplicationForm,
} from "@/hooks/application/use-submit-application-form"
import { useMyLeaveBalance } from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"

import { useState } from "react"

import { ArrowLeft, Send, X } from "lucide-react"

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

function ApplicationTypePicker({ onClose }: { onClose: () => void }) {
  useLocale()

  return (
    <div className="p-6 grid grid-cols-2 gap-4">
      {Object.entries(APP_TYPE_META).map(([type, m]) => {
        const Icon = m.icon
        return (
          <button
            key={type}
            type="button"
            onClick={() => {
              onClose()
              routerNavigate(ROUTES.APPLICATION.CREATE.replace(":type", type))
            }}
            className="flex items-center gap-4 p-4 rounded-xl border border-border text-left hover:shadow-md hover:border-primary/50 transition-all active:scale-[0.98] bg-card hover:bg-muted/40 cursor-pointer"
          >
            <div
              className={`size-10  shrink-0 rounded-full flex items-center justify-center ${m.color} ${m.bg}`}
            >
              <Icon size={18} />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-foreground">{m.label}</p>
              <p className="text-xs/snug text-muted-foreground mt-0.5 ">{m.hint}</p>
            </div>
          </button>
        )
      })}
    </div>
  )
}

function SubmitApplicationDateFields({
  selectedType,
  meta,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: {
  selectedType: string
  meta: {
    label: string
    color: string
    bg: string
    border: string
    icon: React.ComponentType<{ size?: number; className?: string }>
  }
  startDate: string
  endDate: string
  onStartDateChange: (val: string) => void
  onEndDateChange: (val: string) => void
}) {
  const { t } = useLocale()
  const Icon = meta.icon
  const hideEndDate = (
    [
      APPLICATION_TYPES.OVERTIME.LABEL,
      APPLICATION_TYPES.SHIFT_SWAP.LABEL,
      APPLICATION_TYPES.LATE_EARLY.LABEL,
      APPLICATION_TYPES.RESIGNATION.LABEL,
    ] as string[]
  ).includes(selectedType)

  return (
    <>
      <div className={`flex items-center gap-2.5 p-3 rounded-xl border ${meta.border} ${meta.bg}`}>
        <Icon size={16} className={meta.color} />
        <span className={`text-sm font-semibold ${meta.color}`}>{meta.label}</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            {selectedType === APPLICATION_TYPES.LATE_EARLY.LABEL
              ? t("application:submitModal.workDateRequired")
              : selectedType === APPLICATION_TYPES.RESIGNATION.LABEL
                ? t("application:submitModal.resignationDateRequired")
                : t("application:submitModal.startDateRequired")}
          </label>
          <DatePicker
            value={startDate || null}
            onChange={(val) => {
              onStartDateChange(val || "")
            }}
            placeholder={t("application:submitModal.selectDatePlaceholder")}
            size="sm"
          />
        </div>
        {!hideEndDate && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              {t("application:submitModal.endDateLabel")}
            </label>
            <DatePicker
              value={endDate || null}
              minDate={startDate}
              onChange={(val) => {
                onEndDateChange(val || "")
              }}
              placeholder={t("application:submitModal.endDatePlaceholder")}
              size="sm"
            />
          </div>
        )}
      </div>
    </>
  )
}

function SubmitApplicationTypeSpecificFields({
  selectedType,
  form,
  setFormField,
}: {
  selectedType: string
  form: ISubmitApplicationFormState
  setFormField: <K extends keyof ISubmitApplicationFormState>(
    k: K,
    v: ISubmitApplicationFormState[K],
  ) => void
}) {
  const { t } = useLocale()
  const targetYear = form.startDate ? Number(form.startDate.slice(0, 4)) || undefined : undefined
  const { data: leaveBalance } = useMyLeaveBalance(targetYear)
  const isSingleDay = !form.endDate || form.endDate === form.startDate

  return (
    <>
      {selectedType === APPLICATION_TYPES.LEAVE.LABEL && (
        <>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              {t("leave:regime.label")}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {([REGIME_TYPE.PAID, REGIME_TYPE.UNPAID] as const).map((rt) => (
                <Button
                  key={rt}
                  type="button"
                  variant={form.leaveRegimeType === rt ? "default" : "outline"}
                  onClick={() => {
                    setFormField("leaveRegimeType", rt)
                  }}
                  className="h-10 rounded-full text-xs font-semibold"
                >
                  {rt === REGIME_TYPE.PAID ? t("leave:regime.paid") : t("leave:regime.unpaid")}
                </Button>
              ))}
            </div>
            {leaveBalance && form.leaveRegimeType === REGIME_TYPE.PAID ? (
              <p className="text-xs text-muted-foreground">
                {t("leave:balance.remaining")}:{" "}
                <span className="font-semibold text-foreground">
                  {t("leave:balance.daysUnit", { count: leaveBalance.remainingDays })}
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
      )}

      {selectedType === APPLICATION_TYPES.OVERTIME.LABEL && (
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
      )}

      {selectedType === APPLICATION_TYPES.LATE_EARLY.LABEL && (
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
              {([true, false] as const).map((v) => (
                <Button
                  key={String(v)}
                  type="button"
                  variant={form.isLate === v ? "default" : "outline"}
                  onClick={() => {
                    setFormField("isLate", v)
                  }}
                  className="rounded-full h-10 text-xs font-semibold"
                >
                  {v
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
      )}

      {selectedType === APPLICATION_TYPES.SHIFT_SWAP.LABEL && (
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
      )}

      {selectedType === APPLICATION_TYPES.WORK_FROM_HOME.LABEL && (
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
      )}
    </>
  )
}

function SubmitApplicationReasonFields({
  reason,
  note,
  onReasonChange,
  onNoteChange,
}: {
  reason: string
  note: string
  onReasonChange: (val: string) => void
  onNoteChange: (val: string) => void
}) {
  const { t } = useLocale()

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          {t("application:submitModal.reasonLabel")}{" "}
          <span className="text-muted-foreground/70 font-normal">
            {t("application:submitModal.reasonHint")}
          </span>
        </label>
        <Textarea
          rows={3}
          minLength={5}
          placeholder={t("application:submitModal.reasonPlaceholder")}
          value={reason}
          onChange={(e) => {
            onReasonChange(e.target.value)
          }}
          className="rounded-xl border border-input bg-background resize-none"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-muted-foreground">
          {t("application:submitModal.noteLabel")}
        </label>
        <Input
          placeholder={t("application:submitModal.notePlaceholder")}
          value={note}
          onChange={(e) => {
            onNoteChange(e.target.value)
          }}
          className="bg-background"
        />
      </div>
    </>
  )
}

export interface ISubmitModalProps {
  onClose: () => void
  onSuccess: () => void
  initialType?: string
}

export function SubmitApplicationModal({ onClose, onSuccess, initialType }: ISubmitModalProps) {
  const { t } = useLocale()
  const [step, setStep] = useState<"type" | "details">(initialType ? "details" : "type")
  const selectedType = initialType || ""

  const { form, setFormField, isSubmitting, handleSubmit } = useSubmitApplicationForm({
    selectedType,
    onSuccess,
    onClose,
  })

  const meta = resolveAppTypeMeta(selectedType)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => {
          e.stopPropagation()
        }}
        className={`bg-background w-full ${step === "type" ? "max-w-3xl" : "max-w-lg"} rounded-xl border border-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all duration-300`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            {step === "details" && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  setStep("type")
                }}
                className="size-8  rounded-full text-muted-foreground hover:bg-muted"
              >
                <ArrowLeft size={16} />
              </Button>
            )}
            <div>
              <h2 className="text-base font-bold text-foreground">
                {step === "type"
                  ? t("application:submitModal.typeStepTitle")
                  : t("application:submitModal.detailsStepTitle", { label: meta.label })}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {step === "type"
                  ? t("application:submitModal.typeStepSubtitle")
                  : t("application:submitModal.detailsStepSubtitle")}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="size-8  rounded-full text-muted-foreground hover:bg-muted"
          >
            <X size={18} />
          </Button>
        </div>

        <div className="overflow-y-auto flex-1">
          {step === "type" ? (
            <ApplicationTypePicker onClose={onClose} />
          ) : (
            <form
              id="submit-form"
              onSubmit={(e) => {
                void handleSubmit(e)
              }}
              className="p-5 flex flex-col gap-4"
            >
              <SubmitApplicationDateFields
                selectedType={selectedType}
                meta={meta}
                startDate={form.startDate}
                endDate={form.endDate}
                onStartDateChange={(val) => setFormField("startDate", val)}
                onEndDateChange={(val) => setFormField("endDate", val)}
              />

              <SubmitApplicationTypeSpecificFields
                selectedType={selectedType}
                form={form}
                setFormField={setFormField}
              />

              <SubmitApplicationReasonFields
                reason={form.reason}
                note={form.note}
                onReasonChange={(val) => setFormField("reason", val)}
                onNoteChange={(val) => setFormField("note", val)}
              />
            </form>
          )}
        </div>

        {step === "details" && (
          <div className="border-t border-border px-5 py-4 flex gap-3 bg-muted/20">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setStep("type")
              }}
              className="flex-1 rounded-full h-10 font-semibold"
            >
              {t("common:actions.back")}
            </Button>
            <Button
              type="submit"
              form="submit-form"
              disabled={isSubmitting}
              className="flex-1 rounded-full h-10 font-bold gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="size-4  rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                  {t("application:submitModal.submitting")}
                </>
              ) : (
                <>
                  <Send size={15} />
                  {t("application:submitModal.submitAction")}
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
