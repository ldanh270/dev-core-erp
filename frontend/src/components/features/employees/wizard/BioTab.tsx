import { BioContactSection } from "@/components/features/employees/wizard/bio/BioContactSection"
import { BioEducationSection } from "@/components/features/employees/wizard/bio/BioEducationSection"
import { BioExperienceSection } from "@/components/features/employees/wizard/bio/BioExperienceSection"
import { BioPersonalInfoSection } from "@/components/features/employees/wizard/bio/BioPersonalInfoSection"
import { getBioFieldError } from "@/lib/employee-form-validation"
import type {
  IEducationItem,
  IEmployeeWizardFormData,
  IExperienceItem,
} from "@/types/employee-wizard.types"

import { useState } from "react"

/** Props accepted by `BioTab`. */
export interface IBioTabProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  addEducation: () => void
  updateEducation: (id: string, field: keyof IEducationItem, value: string) => void
  removeEducation: (id: string) => void
  addExperience: () => void
  updateExperience: (id: string, field: keyof IExperienceItem, value: string) => void
  removeExperience: (id: string) => void
  hasAttemptedSubmit?: boolean
}

/** Biography and personal background step orchestrator for the employee creation wizard. */
export function BioTab({
  formData,
  updateField,
  addEducation,
  updateEducation,
  removeEducation,
  addExperience,
  updateExperience,
  removeExperience,
  hasAttemptedSubmit,
}: IBioTabProps) {
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({})
  const handleBlur = (field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }))
  }

  const fullNameError = getBioFieldError("fullName", formData.fullName)
  const phoneError = getBioFieldError("phone", formData.phone)
  const emailError = getBioFieldError("email", formData.email)

  return (
    <div className="animate-in fade-in space-y-6 duration-300">
      <BioPersonalInfoSection
        formData={formData}
        updateField={updateField}
        touchedFields={touchedFields}
        handleBlur={handleBlur}
        hasAttemptedSubmit={hasAttemptedSubmit}
        fullNameError={fullNameError}
      />

      <BioContactSection
        formData={formData}
        updateField={updateField}
        touchedFields={touchedFields}
        handleBlur={handleBlur}
        hasAttemptedSubmit={hasAttemptedSubmit}
        phoneError={phoneError}
        emailError={emailError}
      />

      <BioEducationSection
        educations={formData.educations}
        addEducation={addEducation}
        updateEducation={updateEducation}
        removeEducation={removeEducation}
      />

      <BioExperienceSection
        experiences={formData.experiences}
        addExperience={addExperience}
        updateExperience={updateExperience}
        removeExperience={removeExperience}
      />
    </div>
  )
}
