import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IEmployee } from "@/types/employee.types"

import { ChevronDown, ChevronUp } from "lucide-react"

interface IEmployeeInfoSectionProps {
  isOpen: boolean
  onToggle: () => void
  employees: IEmployee[]
  selectedEmployeeId: string
  onSelectEmployeeId: (id: string) => void
  selectedEmployee?: IEmployee | null
  onBlur: (field: string) => void
  isError: boolean
}

/**
 * Presentational form section selecting the target employee and showing active position summary.
 */
export function EmployeeInfoSection({
  isOpen,
  onToggle,
  employees,
  selectedEmployeeId,
  onSelectEmployeeId,
  selectedEmployee,
  onBlur,
  isError,
}: IEmployeeInfoSectionProps) {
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
            {t("employees:contractsInsurance.employeeInfoSection.title")}
          </h2>
        </div>
      </button>

      {isOpen && (
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:contractsInsurance.employeeInfoSection.fullNameLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedEmployeeId}
              onValueChange={(val) => {
                onSelectEmployeeId(val)
                onBlur("selectedEmployeeId")
              }}
            >
              <SelectTrigger
                className={cn(
                  "rounded-full",
                  isError && "border-destructive ring-1 ring-destructive",
                )}
              >
                <SelectValue
                  placeholder={t(
                    "employees:contractsInsurance.employeeInfoSection.fullNamePlaceholder",
                  )}
                />
              </SelectTrigger>
              <SelectContent>
                {employees.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.fullName} ({emp.username})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isError && (
              <p className="text-xs text-destructive font-medium mt-1">
                {t("employees:contractsInsurance.employeeInfoSection.fullNameRequired")}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:contractsInsurance.employeeInfoSection.employeeCodeLabel")}
            </Label>
            <Input
              value={selectedEmployee?.id ? selectedEmployee.id.slice(-6).toUpperCase() : ""}
              placeholder={t(
                "employees:contractsInsurance.employeeInfoSection.employeeCodePlaceholder",
              )}
              disabled
              className="rounded-full bg-muted/40 font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:contractsInsurance.employeeInfoSection.departmentLabel")}
            </Label>
            <Input
              value={
                selectedEmployee
                  ? t("employees:contractsInsurance.employeeInfoSection.defaultDepartment")
                  : ""
              }
              placeholder={t(
                "employees:contractsInsurance.employeeInfoSection.departmentPlaceholder",
              )}
              disabled
              className="rounded-full bg-muted/40"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:contractsInsurance.employeeInfoSection.positionLabel")}
            </Label>
            <Input
              value={selectedEmployee?.position || ""}
              placeholder={t(
                "employees:contractsInsurance.employeeInfoSection.positionPlaceholder",
              )}
              disabled
              className="rounded-full bg-muted/40"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:contractsInsurance.employeeInfoSection.workLocationLabel")}
            </Label>
            <Input
              value={
                selectedEmployee
                  ? t("employees:contractsInsurance.employeeInfoSection.defaultWorkLocation")
                  : ""
              }
              placeholder={t(
                "employees:contractsInsurance.employeeInfoSection.workLocationPlaceholder",
              )}
              disabled
              className="rounded-full bg-muted/40"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:contractsInsurance.employeeInfoSection.workScheduleLabel")}
            </Label>
            <Input
              value={
                selectedEmployee
                  ? selectedEmployee.workScheduleType === "FULL_TIME"
                    ? t("employees:contractsInsurance.employeeInfoSection.workScheduleFullTime")
                    : t("employees:contractsInsurance.employeeInfoSection.workSchedulePartTime")
                  : ""
              }
              placeholder={t(
                "employees:contractsInsurance.employeeInfoSection.workSchedulePlaceholder",
              )}
              disabled
              className="rounded-full bg-muted/40"
            />
          </div>
        </div>
      )}
    </div>
  )
}
