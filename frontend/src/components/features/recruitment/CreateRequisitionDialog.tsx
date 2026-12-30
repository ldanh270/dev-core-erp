import { RecruitmentFormFieldEditor } from "@/components/features/recruitment/RecruitmentFormFieldEditor"
import { RequisitionFormFields } from "@/components/features/recruitment/create-requisition/RequisitionFormFields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useRequisitionForm } from "@/hooks/recruitment/use-requisition-form"
import { useLocale } from "@/hooks/use-locale"
import type { IJobRequisition } from "@/types/recruitment.types"

export interface ICreateRequisitionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  requisition?: IJobRequisition | null
}

/**
 * Modal dialog for drafting or editing job requisitions, configuring target dates,
 * headcount, approver selection, and dynamic candidate form schemas.
 */
export function CreateRequisitionDialog({
  open,
  onOpenChange,
  requisition,
}: ICreateRequisitionDialogProps) {
  const { t } = useLocale()
  const {
    form,
    employmentType,
    priority,
    approverId,
    targetHireDate,
    targetCloseDate,
    candidateSchema,
    setCandidateSchema,
    approvers,
    isLoadingApprovers,
    isEdit,
    isPending,
    close,
    onSubmit,
  } = useRequisitionForm({ open, onOpenChange, requisition })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto rounded-xl">
        <form className="grid gap-6" noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              {isEdit
                ? t("recruitment:coreDashboard.createRequisitionDialog.editTitle")
                : t("recruitment:coreDashboard.createRequisitionDialog.createTitle")}
            </DialogTitle>
            <DialogDescription>
              {isEdit
                ? t("recruitment:coreDashboard.createRequisitionDialog.editDescription")
                : t("recruitment:coreDashboard.createRequisitionDialog.createDescription")}
            </DialogDescription>
          </DialogHeader>

          <RequisitionFormFields
            form={form}
            employmentType={employmentType}
            priority={priority}
            approverId={approverId}
            targetHireDate={targetHireDate}
            targetCloseDate={targetCloseDate}
            approvers={approvers}
            isLoadingApprovers={isLoadingApprovers}
          />

          <div className="border-t border-border pt-5">
            <RecruitmentFormFieldEditor fields={candidateSchema} onChange={setCandidateSchema} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={close} disabled={isPending}>
              {t("recruitment:coreDashboard.createRequisitionDialog.cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending
                ? isEdit
                  ? t("recruitment:coreDashboard.createRequisitionDialog.saving")
                  : t("recruitment:coreDashboard.createRequisitionDialog.creating")
                : isEdit
                  ? t("recruitment:coreDashboard.createRequisitionDialog.saveChanges")
                  : t("recruitment:coreDashboard.createRequisitionDialog.createSubmit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
