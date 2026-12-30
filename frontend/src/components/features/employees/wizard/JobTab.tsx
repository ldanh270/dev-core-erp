import { JobAccountSection } from "@/components/features/employees/wizard/job/JobAccountSection"
import { JobAssignmentSection } from "@/components/features/employees/wizard/job/JobAssignmentSection"
import { JobPayrollOnboardingSection } from "@/components/features/employees/wizard/job/JobPayrollOnboardingSection"
import { useJobTab } from "@/hooks/employees/use-job-tab"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"

/** Props contract for `JobTab`. */
export interface IJobTabProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  hasAttemptedSubmit?: boolean
}

/**
 * Composes the job assignment, account credentials, and payroll onboarding sections
 * for the employee creation wizard. UI only; queries and effects live in `useJobTab`.
 *
 * @param props - Wizard form data, field updater, and submit-attempt validation flag (`IJobTabProps`).
 */
export function JobTab({ formData, updateField, hasAttemptedSubmit }: IJobTabProps) {
  const {
    roles,
    positions,
    managerCandidates,
    templates,
    canConfigurePayroll,
    touchedFields,
    errors,
    openJobInfo,
    toggleJobInfo,
    openAccountInfo,
    toggleAccountInfo,
    openPayroll,
    togglePayroll,
    handleBlur,
    handleSelectSalaryTemplate,
  } = useJobTab({ formData, updateField })

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <JobAssignmentSection
        formData={formData}
        updateField={updateField}
        positions={positions}
        managerCandidates={managerCandidates}
        touchedFields={touchedFields}
        errors={errors}
        hasAttemptedSubmit={hasAttemptedSubmit}
        isOpen={openJobInfo}
        onToggle={toggleJobInfo}
        onBlur={handleBlur}
      />

      <JobAccountSection
        formData={formData}
        updateField={updateField}
        roles={roles}
        isOpen={openAccountInfo}
        onToggle={toggleAccountInfo}
      />

      {canConfigurePayroll && (
        <JobPayrollOnboardingSection
          formData={formData}
          templates={templates}
          isOpen={openPayroll}
          onToggle={togglePayroll}
          onSelectSalaryTemplate={handleSelectSalaryTemplate}
          onBaseSalaryChange={(salary) => updateField("baseSalary", salary)}
        />
      )}
    </div>
  )
}
