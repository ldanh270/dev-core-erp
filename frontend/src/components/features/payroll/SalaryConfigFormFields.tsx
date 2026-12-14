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
  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="templateId"
          render={({ field }) => (
            <FormItem className="col-span-2 bg-muted/20 p-4 rounded-xl border border-border/50">
              <FormLabel className="text-sm font-semibold text-foreground">
                Mẫu phiếu lương áp dụng
              </FormLabel>
              <FormDescription className="text-xs mb-2">
                Nhân sự sẽ được tính lương tự động dựa trên các thành phần (components) của mẫu này.
              </FormDescription>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="rounded-full h-10 bg-background">
                    <SelectValue placeholder="-- Chọn mẫu phiếu lương --" />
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
              <FormLabel className="font-semibold">Lương cơ bản (VND)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  className="rounded-md h-9"
                  placeholder="Nhập lương cơ bản..."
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
              <FormLabel className="font-semibold">Ngày áp dụng</FormLabel>
              <FormControl>
                <DatePicker
                  value={field.value || null}
                  onChange={(val) => field.onChange(val || "")}
                  placeholder="Chọn ngày áp dụng..."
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
              <FormLabel className="font-semibold">Ghi chú thay đổi</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Lý do thay đổi lương hoặc ghi chú thêm..."
                  className="rounded-lg resize-none min-h-16"
                  {...field}
                />
              </FormControl>
              <FormDescription className="text-[10px]">
                Sẽ được ghi lại trong lịch sử để đối chiếu sau này.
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
          Hủy
        </Button>
        <Button type="submit" disabled={isPending} className="rounded-full cursor-pointer">
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Lưu cấu hình
        </Button>
      </DialogFooter>
    </div>
  )
}
