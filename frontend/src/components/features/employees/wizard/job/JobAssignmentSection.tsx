import { CollapsibleSection } from "@/components/features/employees/wizard/bio/CollapsibleSection"
import { JobScheduleFields } from "@/components/features/employees/wizard/job/JobScheduleFields"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { IJobTabErrors } from "@/hooks/employees/use-job-tab"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"
import type { IEmployee } from "@/types/employee.types"

/** Props contract for `JobAssignmentSection`. */
export interface IJobAssignmentSectionProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  positions: Array<{ id: string; name: string }>
  managerCandidates: IEmployee[]
  touchedFields: ReadonlySet<string>
  errors: IJobTabErrors
  hasAttemptedSubmit?: boolean
  isOpen: boolean
  onToggle: () => void
  onBlur: (field: string) => void
}

/**
 * Renders the collapsible job assignment card covering employee code, branch, department,
 * position, start date, employment category, schedule model, and direct manager.
 *
 * @param props - Wizard form state, reference options, validation map, and accordion handlers (`IJobAssignmentSectionProps`).
 */
export function JobAssignmentSection({
  formData,
  updateField,
  positions,
  managerCandidates,
  touchedFields,
  errors,
  hasAttemptedSubmit,
  isOpen,
  onToggle,
  onBlur,
}: IJobAssignmentSectionProps) {
  const { t } = useLocale()
  const showEmployeeCodeError = Boolean(touchedFields.has("employeeCode") || hasAttemptedSubmit)
  const showWorkLocationError = Boolean(touchedFields.has("workLocation") || hasAttemptedSubmit)
  const showDepartmentError = Boolean(touchedFields.has("department") || hasAttemptedSubmit)
  const showPositionError = Boolean(touchedFields.has("positionId") || hasAttemptedSubmit)
  const showStartDateError = Boolean(touchedFields.has("startDate") || hasAttemptedSubmit)

  return (
    <CollapsibleSection
      title={t("employees:directoryWizard.wizard.job.jobInfoTitle")}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.job.employeeCodeLabel")}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.job.employeeCodePlaceholder")}
            value={formData.employeeCode}
            onChange={(e) => updateField("employeeCode", e.target.value)}
            onBlur={() => onBlur("employeeCode")}
            className={cn(
              "rounded-full bg-muted/40 font-mono",
              showEmployeeCodeError &&
                errors.employeeCode &&
                "border-destructive ring-1 ring-destructive",
            )}
            required
          />
          {showEmployeeCodeError && errors.employeeCode && (
            <p className="text-xs text-destructive font-medium mt-1">{errors.employeeCode}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.job.workLocationLabel")}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Select
            value={formData.workLocation}
            onValueChange={(val) => {
              updateField("workLocation", val)
              onBlur("workLocation")
            }}
          >
            <SelectTrigger
              onBlur={() => onBlur("workLocation")}
              className={cn(
                "rounded-full",
                showWorkLocationError &&
                  errors.workLocation &&
                  "border-destructive ring-1 ring-destructive",
              )}
            >
              <SelectValue
                placeholder={t("employees:directoryWizard.wizard.job.workLocationPlaceholder")}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hanoi">
                {t("employees:directoryWizard.wizard.job.workLocations.hanoi")}
              </SelectItem>
              <SelectItem value="hcm">
                {t("employees:directoryWizard.wizard.job.workLocations.hcm")}
              </SelectItem>
              <SelectItem value="danang">
                {t("employees:directoryWizard.wizard.job.workLocations.danang")}
              </SelectItem>
            </SelectContent>
          </Select>
          {showWorkLocationError && errors.workLocation && (
            <p className="text-xs text-destructive font-medium mt-1">{errors.workLocation}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.job.departmentLabel")}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Select
            value={formData.department}
            onValueChange={(val) => {
              updateField("department", val)
              onBlur("department")
            }}
          >
            <SelectTrigger
              onBlur={() => onBlur("department")}
              className={cn(
                "rounded-full",
                showDepartmentError &&
                  errors.department &&
                  "border-destructive ring-1 ring-destructive",
              )}
            >
              <SelectValue
                placeholder={t("employees:directoryWizard.wizard.job.departmentPlaceholder")}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hr">
                {t("employees:directoryWizard.wizard.job.departments.hr")}
              </SelectItem>
              <SelectItem value="it">
                {t("employees:directoryWizard.wizard.job.departments.it")}
              </SelectItem>
              <SelectItem value="sales">
                {t("employees:directoryWizard.wizard.job.departments.sales")}
              </SelectItem>
              <SelectItem value="accounting">
                {t("employees:directoryWizard.wizard.job.departments.accounting")}
              </SelectItem>
            </SelectContent>
          </Select>
          {showDepartmentError && errors.department && (
            <p className="text-xs text-destructive font-medium mt-1">{errors.department}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.job.positionLabel")}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Select
            value={formData.positionId || undefined}
            onValueChange={(val) => {
              updateField("positionId", val)
              onBlur("positionId")
            }}
          >
            <SelectTrigger
              onBlur={() => onBlur("positionId")}
              className={cn(
                "rounded-full",
                showPositionError &&
                  errors.positionId &&
                  "border-destructive ring-1 ring-destructive",
              )}
            >
              <SelectValue
                placeholder={t("employees:directoryWizard.wizard.job.positionPlaceholder")}
              />
            </SelectTrigger>
            <SelectContent>
              {positions.map((pos) => (
                <SelectItem key={pos.id} value={pos.id}>
                  {pos.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {showPositionError && errors.positionId && (
            <p className="text-xs text-destructive font-medium mt-1">{errors.positionId}</p>
          )}
        </div>

        <JobScheduleFields
          formData={formData}
          updateField={updateField}
          managerCandidates={managerCandidates}
          showStartDateError={showStartDateError}
          startDateError={errors.startDate}
          onBlurStartDate={() => onBlur("startDate")}
        />
      </div>
    </CollapsibleSection>
  )
}
