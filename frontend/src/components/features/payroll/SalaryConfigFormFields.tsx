import { DatePicker } from "@/components/common"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form-ui"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useLocale } from "@/hooks/use-locale"
import type { SalaryConfigFormValues } from "@/schemas/payroll.schema"
import type { IPayslipTemplate } from "@/types/payroll.types"

import { Loader2 } from "lucide-react"
import type { UseFormReturn } from "react-hook-form"

/** Props for the employee salary configuration form fields. */
export interface ISalaryConfigFormFieldsProps {
  form: UseFormReturn<SalaryConfigFormValues>
  templates?: IPayslipTemplate[]
  isPending?: boolean
  onClose: () => void
}

/**
 * Presentational form fields for editing an employee's payslip template, base salary, and effective date.
 *
 * @param props - React Hook Form instance, available templates, pending flag, and cancel handler.
 */
export function SalaryConfigFormFields({
  form,
  templates,
  isPending,
  onClose,
}: ISalaryConfigFormFieldsProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="templateId"
          render={({ field }) => (
            <FormItem className="col-span-2 bg-muted/20 p-4 rounded-xl border border-border/50">
              <FormLabel className="text-sm font-semibold text-foreground">
                {t("payroll:salaryTemplates.employeeSalary.configForm.templateLabel")}
              </FormLabel>
              <FormDescription className="text-xs mb-2">
                {t("payroll:salaryTemplates.employeeSalary.configForm.templateDescription")}
              </FormDescription>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="rounded-full h-10 bg-background">
                    <SelectValue
                      placeholder={t(
                        "payroll:salaryTemplates.employeeSalary.configForm.templatePlaceholder",
                      )}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {templates?.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="baseSalary"
          render={({ field }) => (
            <FormItem className="col-span-2 md:col-span-1">
              <FormLabel className="font-semibold">
                {t("payroll:salaryTemplates.employeeSalary.configForm.baseSalaryLabel")}
              </FormLabel>
              <FormControl>
                <Input
                  type="number"
                  className="rounded-md h-9"
                  placeholder={t(
                    "payroll:salaryTemplates.employeeSalary.configForm.baseSalaryPlaceholder",
                  )}
                  {...field}
                  onChange={(event) => field.onChange(Number(event.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="effectiveFrom"
          render={({ field }) => (
            <FormItem className="col-span-2 md:col-span-1">
              <FormLabel className="font-semibold">
                {t("payroll:salaryTemplates.employeeSalary.configForm.effectiveFromLabel")}
              </FormLabel>
              <FormControl>
                <DatePicker
                  value={field.value || null}
                  onChange={(val) => field.onChange(val || "")}
                  placeholder={t(
                    "payroll:salaryTemplates.employeeSalary.configForm.effectiveFromPlaceholder",
                  )}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="note"
          render={({ field }) => (
            <FormItem className="col-span-2 border-t pt-4">
              <FormLabel className="font-semibold">
                {t("payroll:salaryTemplates.employeeSalary.configForm.noteLabel")}
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t(
                    "payroll:salaryTemplates.employeeSalary.configForm.notePlaceholder",
                  )}
                  className="rounded-lg resize-none min-h-16"
                  {...field}
                />
              </FormControl>
              <FormDescription className="text-[10px]">
                {t("payroll:salaryTemplates.employeeSalary.configForm.noteDescription")}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <DialogFooter className="pt-4 border-t gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="rounded-full cursor-pointer"
        >
          {t("actions.cancel")}
        </Button>
        <Button type="submit" disabled={isPending} className="rounded-full cursor-pointer">
          {isPending && <Loader2 className="mr-2 size-4  animate-spin" />}
          {t("payroll:salaryTemplates.employeeSalary.configForm.saveConfig")}
        </Button>
      </DialogFooter>
    </div>
  )
}
