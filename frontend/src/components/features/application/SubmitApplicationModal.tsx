import { ApplicationTypePicker } from "@/components/features/application/submit-modal/ApplicationTypePicker"
import { SubmitApplicationDateFields } from "@/components/features/application/submit-modal/SubmitApplicationDateFields"
import { SubmitApplicationReasonFields } from "@/components/features/application/submit-modal/SubmitApplicationReasonFields"
import { SubmitApplicationTypeSpecificFields } from "@/components/features/application/submit-modal/SubmitApplicationTypeSpecificFields"
import { Button } from "@/components/ui/button"
import { useSubmitApplicationModal } from "@/hooks/application/use-submit-application-modal"

import { ArrowLeft, Send, X } from "lucide-react"

/** Props contract for `SubmitApplicationModal`. */
export interface ISubmitModalProps {
  onClose: () => void
  onSuccess: () => void
  initialType?: string
}

/**
 * Renders the two-step application submission modal (type picker and details
 * form). UI only; step state, leave balance lookup, and submission logic live
 * in `useSubmitApplicationModal`.
 *
 * @param props - Close/success handlers and optional initial type (`ISubmitModalProps`).
 */
export function SubmitApplicationModal({ onClose, onSuccess, initialType }: ISubmitModalProps) {
  const {
    t,
    step,
    selectedType,
    meta,
    form,
    setFormField,
    isSubmitting,
    isSingleDay,
    leaveBalance,
    handleSubmit,
    handleBackToTypePicker,
  } = useSubmitApplicationModal({ initialType, onSuccess, onClose })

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
                onClick={handleBackToTypePicker}
                className="size-8 rounded-full text-muted-foreground hover:bg-muted"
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
            className="size-8 rounded-full text-muted-foreground hover:bg-muted"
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
                onStartDateChange={(val) => {
                  setFormField("startDate", val)
                }}
                onEndDateChange={(val) => {
                  setFormField("endDate", val)
                }}
              />

              <SubmitApplicationTypeSpecificFields
                selectedType={selectedType}
                form={form}
                setFormField={setFormField}
                isSingleDay={isSingleDay}
                remainingPaidDays={leaveBalance?.remainingDays}
              />

              <SubmitApplicationReasonFields
                reason={form.reason}
                note={form.note}
                onReasonChange={(val) => {
                  setFormField("reason", val)
                }}
                onNoteChange={(val) => {
                  setFormField("note", val)
                }}
              />
            </form>
          )}
        </div>

        {step === "details" && (
          <div className="border-t border-border px-5 py-4 flex gap-3 bg-muted/20">
            <Button
              type="button"
              variant="outline"
              onClick={handleBackToTypePicker}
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
                  <div className="size-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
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
