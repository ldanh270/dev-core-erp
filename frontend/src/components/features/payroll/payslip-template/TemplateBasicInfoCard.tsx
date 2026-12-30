import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form-ui"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { IExtendedFormData } from "@/hooks/payroll/use-payslip-template-form"
import { useLocale } from "@/hooks/use-locale"

import type { UseFormReturn } from "react-hook-form"

/** Props contract for `TemplateBasicInfoCard`. */
export interface ITemplateBasicInfoCardProps {
  form: UseFormReturn<IExtendedFormData>
  isReadOnly?: boolean
}

/**
 * Renders the basic metadata and onboarding default pre-fill rules section of a payslip template form.
 *
 * @param props - Active React Hook Form controller and read-only toggle (`ITemplateBasicInfoCardProps`).
 */
export function TemplateBasicInfoCard({ form, isReadOnly }: ITemplateBasicInfoCardProps) {
  const { t } = useLocale()

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <div className="px-6 py-4 border-b border-border bg-muted/50">
        <h2 className="font-semibold text-foreground">
          {t("payroll:salaryTemplates.payslipTemplates.form.basicInfoTitle")}
        </h2>
      </div>
      <div className="p-6 space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">
                {t("payroll:salaryTemplates.payslipTemplates.form.nameLabel")}{" "}
                <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder={t("payroll:salaryTemplates.payslipTemplates.form.namePlaceholder")}
                  {...field}
                  className="rounded-full border-border shadow-none"
                  disabled={isReadOnly}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground">
                {t("payroll:salaryTemplates.payslipTemplates.form.descriptionLabel")}
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t(
                    "payroll:salaryTemplates.payslipTemplates.form.descriptionPlaceholder",
                  )}
                  {...field}
                  className="rounded-xl border-border shadow-none min-h-25 resize-y"
                  disabled={isReadOnly}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border">
          <FormField
            control={form.control}
            name="defaultForSchedule"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-muted-foreground">
                  Mặc định cho lịch làm việc
                </FormLabel>
                <Select
                  value={field.value ?? "NONE"}
                  onValueChange={(v) => field.onChange(v === "NONE" ? null : v)}
                  disabled={isReadOnly}
                >
                  <FormControl>
                    <SelectTrigger className="rounded-xl h-10">
                      <SelectValue placeholder="Không áp dụng" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="NONE">Không chọn</SelectItem>
                    <SelectItem value="FULL_TIME">Full-Time</SelectItem>
                    <SelectItem value="PART_TIME">Part-Time</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="defaultForType"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-muted-foreground">
                  Mặc định cho loại nhân viên
                </FormLabel>
                <Select
                  value={field.value ?? "NONE"}
                  onValueChange={(v) => field.onChange(v === "NONE" ? null : v)}
                  disabled={isReadOnly}
                >
                  <FormControl>
                    <SelectTrigger className="rounded-xl h-10">
                      <SelectValue placeholder="Không áp dụng" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="NONE">Không chọn</SelectItem>
                    <SelectItem value="FULL_TIME">Full-Time</SelectItem>
                    <SelectItem value="PART_TIME">Part-Time</SelectItem>
                    <SelectItem value="CONTRACTOR">Contractor</SelectItem>
                    <SelectItem value="INTERN">Intern</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="isDefault"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-xl border border-border px-3.5 py-2.5 mt-5">
                <FormLabel className="text-xs font-medium text-foreground">
                  Mẫu mặc định chung
                </FormLabel>
                <FormControl>
                  <Switch
                    checked={Boolean(field.value)}
                    onCheckedChange={field.onChange}
                    disabled={isReadOnly}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  )
}
