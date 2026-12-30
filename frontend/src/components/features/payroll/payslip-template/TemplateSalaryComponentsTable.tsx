import { ExcelFormulaInput } from "@/components/features/payroll/ExcelFormulaInput"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-ui"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { IExtendedFormData } from "@/hooks/payroll/use-payslip-template-form"
import { useLocale } from "@/hooks/use-locale"

import { ArrowDown, ArrowUp, Minus, Plus } from "lucide-react"
import type { FieldArrayWithId, UseFormReturn } from "react-hook-form"

/** Props contract for `TemplateSalaryComponentsTable`. */
export interface ITemplateSalaryComponentsTableProps {
  form: UseFormReturn<IExtendedFormData>
  fields: FieldArrayWithId<IExtendedFormData, "components", "id">[]
  remove: (index: number) => void
  moveComponentUp: (index: number) => void
  moveComponentDown: (index: number) => void
  isReadOnly?: boolean
  onOpenSelectModal: () => void
}

/**
 * Renders the ordered table of salary components, inline formula overrides, and reordering controls
 * inside `CreatePayslipTemplateForm`.
 *
 * @param props - Form field array state, ordering/removal actions, and picker modal trigger (`ITemplateSalaryComponentsTableProps`).
 */
export function TemplateSalaryComponentsTable({
  form,
  fields,
  remove,
  moveComponentUp,
  moveComponentDown,
  isReadOnly,
  onOpenSelectModal,
}: ITemplateSalaryComponentsTableProps) {
  const { t } = useLocale()

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <div className="px-6 py-4 border-b border-border bg-muted/50 flex items-center justify-between">
        <h2 className="font-semibold text-foreground">
          {t("payroll:salaryTemplates.payslipTemplates.form.componentsSectionTitle")}
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            {t("payroll:salaryTemplates.payslipTemplates.form.copyExistingLabel")}
          </span>
          <Select disabled={isReadOnly}>
            <SelectTrigger className="w-50 rounded-full border-border h-11 bg-card shadow-none focus:ring-1 focus:ring-primary">
              <SelectValue
                placeholder={t(
                  "payroll:salaryTemplates.payslipTemplates.form.copyExistingPlaceholder",
                )}
              />
            </SelectTrigger>
            <SelectContent className="border-border rounded-xl shadow-sm">
              <SelectItem value="none" disabled>
                {t("payroll:salaryTemplates.payslipTemplates.form.copyExistingEmpty")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="p-6">
        <div className="border border-border rounded-xl overflow-hidden bg-background mb-4">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="border-b border-border hover:bg-transparent">
                <TableHead className="font-semibold text-foreground">
                  {t("payroll:salaryTemplates.payslipTemplates.form.colComponentName")}
                </TableHead>
                <TableHead className="font-semibold text-foreground">
                  {t("payroll:salaryTemplates.payslipTemplates.form.colDisplayName")}
                </TableHead>
                <TableHead className="font-semibold text-foreground">
                  {t("payroll:salaryTemplates.payslipTemplates.form.colFormula")}
                </TableHead>
                <TableHead className="text-center font-semibold text-foreground w-20">
                  {t("actions.actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fields.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full border-primary text-primary hover:bg-primary/10 shadow-none px-6"
                      onClick={onOpenSelectModal}
                      disabled={isReadOnly}
                    >
                      <Plus className="size-4 mr-2" />
                      {t("payroll:salaryTemplates.payslipTemplates.form.addComponent")}
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                fields.map((field, index) => (
                  <TableRow key={field.id} className="border-b border-border hover:bg-muted/50">
                    <TableCell>
                      <Input
                        disabled
                        value={field._name}
                        className="bg-transparent border-none shadow-none text-foreground px-0 disabled:opacity-100"
                      />
                    </TableCell>
                    <TableCell>
                      <FormField
                        control={form.control}
                        name={`components.${index}._displayName`}
                        render={({ field: inputField }) => (
                          <Input
                            {...inputField}
                            className="rounded-full border-border shadow-none h-8 text-foreground"
                            disabled={isReadOnly}
                          />
                        )}
                      />
                    </TableCell>
                    <TableCell className="min-w-72">
                      <FormField
                        control={form.control}
                        name={`components.${index}.overrideFormula`}
                        render={({ field: inputField }) => (
                          <ExcelFormulaInput
                            value={inputField.value || ""}
                            onChange={inputField.onChange}
                            componentCode={field._code}
                            disabled={isReadOnly}
                            showQuickChips={false}
                          />
                        )}
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="inline-flex items-center gap-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 rounded-full"
                          onClick={() => moveComponentUp(index)}
                          disabled={isReadOnly || index === 0}
                          title="Đưa lên"
                        >
                          <ArrowUp className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 rounded-full"
                          onClick={() => moveComponentDown(index)}
                          disabled={isReadOnly || index === fields.length - 1}
                          title="Đưa xuống"
                        >
                          <ArrowDown className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 rounded-full text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => remove(index)}
                          disabled={isReadOnly}
                        >
                          <Minus className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {!isReadOnly && fields.length > 0 && (
          <div className="flex justify-center mt-4">
            <Button
              type="button"
              variant="outline"
              className="rounded-full border-primary text-primary hover:bg-primary/10 shadow-none px-6"
              onClick={onOpenSelectModal}
            >
              <Plus className="size-4 mr-2" />
              {t("payroll:salaryTemplates.payslipTemplates.form.addComponent")}
            </Button>
          </div>
        )}
        {form.formState.errors.components?.root && (
          <p className="text-sm font-medium text-destructive mt-2 text-center">
            {form.formState.errors.components.root.message}
          </p>
        )}
      </div>
    </div>
  )
}
