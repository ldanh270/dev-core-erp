import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useLocale } from "@/hooks/use-locale"
import type { IPayslipTemplate } from "@/types/payroll.types"

interface IDeletePayslipTemplateDialogProps {
  template: IPayslipTemplate | null
  onClose: () => void
  onConfirm: () => void
  isDeleting: boolean
}

/**
 * Confirmation dialog for permanently deleting an unassigned payslip template.
 */
export function DeletePayslipTemplateDialog({
  template,
  onClose,
  onConfirm,
  isDeleting,
}: IDeletePayslipTemplateDialogProps) {
  const { t } = useLocale()

  return (
    <Dialog open={Boolean(template)} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-xl border border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground text-xl">
            {t("payroll:salaryTemplates.common.confirmDeleteTitle")}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground mt-4 text-base">
            {t("payroll:salaryTemplates.payslipTemplates.deleteDialog.descriptionPrefix")}{" "}
            <span className="font-semibold text-foreground">{template?.name}</span>
            {t("payroll:salaryTemplates.common.deleteWarningSuffix")}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6 flex items-center justify-end gap-3">
          <Button
            variant="outline"
            className="rounded-full border-border hover:bg-accent px-6 shadow-none cursor-pointer"
            onClick={onClose}
            disabled={isDeleting}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            variant="destructive"
            className="rounded-full px-6 shadow-none cursor-pointer"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? t("payroll:salaryTemplates.common.deleting") : t("actions.delete")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
