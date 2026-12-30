import { SalaryComponentSelectModal } from "@/components/features/payroll/SalaryComponentSelectModal"
import { TemplateBasicInfoCard } from "@/components/features/payroll/payslip-template/TemplateBasicInfoCard"
import { TemplateFormFooter } from "@/components/features/payroll/payslip-template/TemplateFormFooter"
import { TemplateSalaryComponentsTable } from "@/components/features/payroll/payslip-template/TemplateSalaryComponentsTable"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form-ui"
import { usePayslipTemplateForm } from "@/hooks/payroll/use-payslip-template-form"
import { useLocale } from "@/hooks/use-locale"
import type { IPayslipTemplate } from "@/types/payroll.types"

import { ChevronLeft } from "lucide-react"

/** Props contract for `CreatePayslipTemplateForm`. */
export interface ICreatePayslipTemplateFormProps {
  initialData?: IPayslipTemplate | null
  isReadOnly?: boolean
  onSuccess?: () => void
  onCancel?: () => void
  onEdit?: () => void
}

/**
 * Composes the full-page payslip template editor (basic metadata, ordered formula components,
 * and sticky footer). UI only; form schema and persistence live in `usePayslipTemplateForm`.
 *
 * @param props - Optional existing template, read-only flag, and lifecycle callbacks (`ICreatePayslipTemplateFormProps`).
 */
export function CreatePayslipTemplateForm({
  initialData,
  isReadOnly = false,
  onSuccess,
  onCancel,
  onEdit,
}: ICreatePayslipTemplateFormProps) {
  const { t } = useLocale()
  const {
    form,
    fields,
    remove,
    moveComponentUp,
    moveComponentDown,
    existingComponentIds,
    handleSelectComponents,
    isModalOpen,
    setIsModalOpen,
    isPending,
    onSubmit,
  } = usePayslipTemplateForm({ initialData, onSuccess })

  return (
    <div className="flex flex-col h-full min-h-screen bg-muted/30">
      <div className="sticky top-0 z-10 flex items-center gap-4 px-6 py-4 bg-background border-b border-border">
        <Button
          variant="ghost"
          size="icon"
          onClick={onCancel}
          className="rounded-full hover:bg-accent"
        >
          <ChevronLeft className="size-5 text-foreground" />
        </Button>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {isReadOnly
            ? t("payroll:salaryTemplates.payslipTemplates.form.titleView")
            : initialData
              ? t("payroll:salaryTemplates.payslipTemplates.form.titleEdit")
              : t("payroll:salaryTemplates.payslipTemplates.form.titleCreate")}
        </h1>
      </div>

      <div className="flex-1 max-w-5xl w-full mx-auto p-6 space-y-6">
        <Form {...form}>
          <form
            id="create-template-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
          >
            <TemplateBasicInfoCard form={form} isReadOnly={isReadOnly} />

            <TemplateSalaryComponentsTable
              form={form}
              fields={fields}
              remove={remove}
              moveComponentUp={moveComponentUp}
              moveComponentDown={moveComponentDown}
              isReadOnly={isReadOnly}
              onOpenSelectModal={() => setIsModalOpen(true)}
            />
          </form>
        </Form>
      </div>

      <TemplateFormFooter
        isReadOnly={isReadOnly}
        isPending={isPending}
        isDirty={form.formState.isDirty}
        onCancel={onCancel}
        onEdit={onEdit}
      />

      <SalaryComponentSelectModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        existingComponentIds={existingComponentIds}
        onSelect={handleSelectComponents}
      />
    </div>
  )
}
