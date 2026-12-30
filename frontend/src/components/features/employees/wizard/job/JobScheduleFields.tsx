import { DatePicker } from "@/components/common"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  EMPLOYMENT_CATEGORY_TYPES,
  WORK_SCHEDULE_TYPE,
  getEmployeeTypeLabel,
} from "@/config/entities/employee.config"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"
import type { IEmployee } from "@/types/employee.types"

/** Props contract for `JobScheduleFields`. */
export interface IJobScheduleFieldsProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  managerCandidates: IEmployee[]
  showStartDateError: boolean
  startDateError: string | null
  onBlurStartDate: () => void
}

/**
 * Renders the start date, employment category, work schedule model, and direct manager fields
 * inside `JobAssignmentSection`.
 *
 * @param props - Wizard form values, manager options, and validation flags (`IJobScheduleFieldsProps`).
 */
export function JobScheduleFields({
  formData,
  updateField,
  managerCandidates,
  showStartDateError,
  startDateError,
  onBlurStartDate,
}: IJobScheduleFieldsProps) {
  const { t } = useLocale()

  return (
    <>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium">
          {t("employees:directoryWizard.wizard.job.startDateLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <DatePicker
          value={formData.startDate || null}
          onChange={(val: string | null) => {
            updateField("startDate", val || "")
            onBlurStartDate()
          }}
          placeholder={t("employees:directoryWizard.wizard.job.startDatePlaceholder")}
        />
        {showStartDateError && startDateError && (
          <p className="text-xs text-destructive font-medium mt-1">{startDateError}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-medium">
          {t("employees:directoryWizard.jobFields.employeeTypeLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <Select
          value={formData.employeeType || EMPLOYMENT_CATEGORY_TYPES[0]}
          onValueChange={(val) => updateField("employeeType", val)}
        >
          <SelectTrigger className="rounded-full">
            <SelectValue
              placeholder={t("employees:directoryWizard.jobFields.employeeTypePlaceholder")}
            />
          </SelectTrigger>
          <SelectContent>
            {EMPLOYMENT_CATEGORY_TYPES.map((typeKey) => (
              <SelectItem key={typeKey} value={typeKey}>
                {getEmployeeTypeLabel(typeKey)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-medium">
          {t("employees:directoryWizard.wizard.job.workScheduleLabel")}{" "}
          <span className="text-destructive">*</span>
        </Label>
        <Select
          value={formData.workScheduleType || WORK_SCHEDULE_TYPE.FULL_TIME}
          onValueChange={(val) => updateField("workScheduleType", val)}
        >
          <SelectTrigger className="rounded-full">
            <SelectValue
              placeholder={t("employees:directoryWizard.wizard.job.workSchedulePlaceholder")}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={WORK_SCHEDULE_TYPE.FULL_TIME}>
              {t("employees:directoryWizard.wizard.job.workSchedules.fullTime")}
            </SelectItem>
            <SelectItem value={WORK_SCHEDULE_TYPE.PART_TIME}>
              {t("employees:directoryWizard.wizard.job.workSchedules.partTime")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-medium">
          {t("employees:directoryWizard.wizard.job.directManagerLabel")}
        </Label>
        <Select
          value={formData.managerId || "none"}
          onValueChange={(val) => updateField("managerId", val === "none" ? "" : val)}
        >
          <SelectTrigger className="rounded-full">
            <SelectValue
              placeholder={t("employees:directoryWizard.wizard.job.directManagerPlaceholder")}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">
              {t("employees:directoryWizard.wizard.job.directManagerPlaceholder")}
            </SelectItem>
            {managerCandidates.map((emp) => (
              <SelectItem key={emp.id} value={emp.id}>
                {emp.fullName}
                {emp.employeeCode ? ` (${emp.employeeCode})` : ` (${emp.username})`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  )
}
