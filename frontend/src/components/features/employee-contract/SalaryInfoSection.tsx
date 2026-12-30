import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { useLocale } from "@/hooks/use-locale"
import type { IPayslipTemplate } from "@/types/payroll.types"

import { ChevronDown, ChevronUp } from "lucide-react"

interface ISalaryInfoSectionProps {
  isOpen: boolean
  onToggle: () => void
  salary: number | ""
  onSalaryChange: (val: number | "") => void
  probationSalaryRate: number | ""
  onProbationSalaryRateChange: (val: number | "") => void
  insuranceSalary: number | ""
  onInsuranceSalaryChange: (val: number | "") => void
  payslipTemplates?: IPayslipTemplate[]
  salaryTemplateId?: string
  onSalaryTemplateChange?: (val: string) => void
  suggestedTemplateId?: string | null
  syncSalaryConfig?: boolean
  onSyncSalaryConfigChange?: (val: boolean) => void
  canManagePayroll?: boolean
}

/**
 * Presentational form section capturing base salary, currency, and default payslip template selection.
 */
export function SalaryInfoSection({
  isOpen,
  onToggle,
  salary,
  onSalaryChange,
  probationSalaryRate,
  onProbationSalaryRateChange,
  insuranceSalary,
  onInsuranceSalaryChange,
  payslipTemplates = [],
  salaryTemplateId = "",
  onSalaryTemplateChange,
  suggestedTemplateId,
  syncSalaryConfig = true,
  onSyncSalaryConfigChange,
  canManagePayroll = false,
}: ISalaryInfoSectionProps) {
  const { t } = useLocale()

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-6 py-4 flex items-center justify-between bg-muted/50 border-b border-border text-left font-semibold text-sm text-foreground cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
          <h2 className="font-semibold text-foreground">
            {t("employees:contractsInsurance.salaryInfoSection.title")}
          </h2>
        </div>
      </button>

      {isOpen && (
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                {t("employees:contractsInsurance.salaryInfoSection.baseSalaryLabel")}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  type="number"
                  value={salary}
                  onChange={(e) => {
                    onSalaryChange(e.target.value === "" ? "" : Number(e.target.value))
                  }}
                  placeholder="0"
                  className="rounded-full pr-8 text-right font-mono"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                {t("employees:contractsInsurance.salaryInfoSection.salaryRateLabel")}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                type="number"
                value={probationSalaryRate}
                onChange={(e) => {
                  onProbationSalaryRateChange(e.target.value === "" ? "" : Number(e.target.value))
                }}
                placeholder="100"
                className="rounded-full text-right font-mono"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                {t("employees:contractsInsurance.salaryInfoSection.insuranceSalaryLabel")}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                type="number"
                value={insuranceSalary}
                onChange={(e) => {
                  onInsuranceSalaryChange(e.target.value === "" ? "" : Number(e.target.value))
                }}
                placeholder="0"
                className="rounded-full text-right font-mono"
                required
              />
            </div>
          </div>

          {canManagePayroll && onSalaryTemplateChange && (
            <div className="pt-4 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Label className="text-xs font-medium">Mẫu phiếu lương áp dụng</Label>
                  {suggestedTemplateId && salaryTemplateId === suggestedTemplateId && (
                    <Badge variant="secondary" className="text-[10px] rounded-full">
                      Gợi ý mặc định
                    </Badge>
                  )}
                </div>
                <Select value={salaryTemplateId} onValueChange={onSalaryTemplateChange}>
                  <SelectTrigger className="rounded-full">
                    <SelectValue placeholder="Chọn mẫu phiếu lương (tự gợi ý khi chọn NV)" />
                  </SelectTrigger>
                  <SelectContent>
                    {payslipTemplates
                      .filter((tpl) => tpl.isActive)
                      .map((tpl) => (
                        <SelectItem key={tpl.id} value={tpl.id}>
                          {tpl.name}
                          {tpl.isDefault ? " (Mặc định)" : ""}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {onSyncSalaryConfigChange && (
                <div className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5 bg-muted/20">
                  <div>
                    <div className="text-xs font-medium">Đồng bộ Cấu hình lương NV</div>
                    <div className="text-[11px] text-muted-foreground">
                      Tự tạo cấu hình lương hiệu lực từ ngày bắt đầu hợp đồng
                    </div>
                  </div>
                  <Switch
                    checked={syncSalaryConfig}
                    onCheckedChange={onSyncSalaryConfigChange}
                    disabled={!salaryTemplateId}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
