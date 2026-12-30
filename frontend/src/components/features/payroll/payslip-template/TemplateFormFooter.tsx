import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

/** Props contract for `TemplateFormFooter`. */
export interface ITemplateFormFooterProps {
  isReadOnly?: boolean
  isPending?: boolean
  isDirty?: boolean
  onCancel?: () => void
  onEdit?: () => void
}

/**
 * Renders the sticky action bar switching between view-mode (`Close`/`Edit`)
 * and edit-mode (`Cancel`/`Save`) buttons for `CreatePayslipTemplateForm`.
 *
 * @param props - Mode flags, submission state, and navigation callbacks (`ITemplateFormFooterProps`).
 */
export function TemplateFormFooter({
  isReadOnly,
  isPending,
  isDirty,
  onCancel,
  onEdit,
}: ITemplateFormFooterProps) {
  const { t } = useLocale()

  return (
    <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 px-6 py-4 bg-background border-t border-border">
      {isReadOnly ? (
        <>
          <Button
            key="close-btn"
            type="button"
            variant="outline"
            className="rounded-full border-border hover:bg-accent shadow-none px-8"
            onClick={onCancel}
          >
            {t("actions.close")}
          </Button>
          <Button
            key="edit-btn"
            type="button"
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-none px-8"
            onClick={(event) => {
              event.preventDefault()
              onEdit?.()
            }}
          >
            {t("actions.edit")}
          </Button>
        </>
      ) : (
        <>
          <Button
            key="cancel-btn"
            type="button"
            variant="outline"
            className="rounded-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground shadow-none px-8"
            onClick={onCancel}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            key="save-btn"
            type="submit"
            form="create-template-form"
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-none px-10"
            disabled={isPending || !isDirty}
          >
            {isPending ? t("payroll:salaryTemplates.common.saving") : t("actions.save")}
          </Button>
        </>
      )}
    </div>
  )
}
