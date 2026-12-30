import { CollapsibleSection } from "@/components/features/employees/wizard/bio/CollapsibleSection"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"
import type { IPayslipTemplate } from "@/types/payroll.types"

/** Props contract for `JobPayrollOnboardingSection`. */
export interface IJobPayrollOnboardingSectionProps {
  formData: IEmployeeWizardFormData
  templates: IPayslipTemplate[]
  isOpen: boolean
  onToggle: () => void
  onSelectSalaryTemplate: (value: string) => void
  onBaseSalaryChange: (value: number) => void
}

/**
 * Renders the initial payroll configuration section allowing HR to assign a payslip template
 * and initial base salary during employee onboarding.
 *
 * @param props - Current onboarding compensation fields, templates list, and change callbacks (`IJobPayrollOnboardingSectionProps`).
 */
export function JobPayrollOnboardingSection({
  formData,
  templates,
  isOpen,
  onToggle,
  onSelectSalaryTemplate,
  onBaseSalaryChange,
}: IJobPayrollOnboardingSectionProps) {
  return (
    <CollapsibleSection
      title="Cấu hình lương ban đầu (Tự động chọn theo mẫu mặc định)"
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Mẫu phiếu lương áp dụng</Label>
          <Select
            value={formData.salaryTemplateId || "NONE"}
            onValueChange={onSelectSalaryTemplate}
          >
            <SelectTrigger className="rounded-full h-10 bg-muted/40">
              <SelectValue placeholder="Chọn mẫu phiếu lương" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="NONE">Thiết lập sau</SelectItem>
              {templates.map((tpl) => (
                <SelectItem key={tpl.id} value={tpl.id}>
                  {tpl.name}
                  {tpl.isDefault ? " (Mặc định)" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Lương cơ bản ban đầu (VND)</Label>
          <Input
            type="number"
            min={0}
            step={500000}
            value={formData.baseSalary ?? 0}
            onChange={(e) => onBaseSalaryChange(Math.max(0, Number(e.target.value) || 0))}
            placeholder="VD: 15000000"
            className="rounded-full bg-muted/40"
          />
        </div>
      </div>
    </CollapsibleSection>
  )
}
