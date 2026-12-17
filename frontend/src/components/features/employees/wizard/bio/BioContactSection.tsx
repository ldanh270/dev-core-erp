import { CollapsibleSection } from "@/components/features/employees/wizard/bio/CollapsibleSection"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"

import { useState } from "react"

/** Props accepted by `BioContactSection`. */
export interface IBioContactSectionProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  touchedFields: Record<string, boolean>
  handleBlur: (field: string) => void
  hasAttemptedSubmit?: boolean
  phoneError?: string | null
  emailError?: string | null
}

/** Contact phone, personal email, and temporary address fields in the bio tab. */
export function BioContactSection({
  formData,
  updateField,
  touchedFields,
  handleBlur,
  hasAttemptedSubmit,
  phoneError,
  emailError,
}: IBioContactSectionProps) {
  const { t } = useLocale()
  const [openContact, setOpenContact] = useState(true)

  return (
    <CollapsibleSection
      title={t("employees:directoryWizard.wizard.bio.contact.title")}
      isOpen={openContact}
      onToggle={() => {
        setOpenContact(!openContact)
      }}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.bio.contact.phoneLabel")}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.bio.contact.phonePlaceholder")}
            value={formData.phone}
            onChange={(e) => {
              updateField("phone", e.target.value)
            }}
            onBlur={() => {
              handleBlur("phone")
            }}
            className={cn(
              "rounded-full",
              (touchedFields.phone || hasAttemptedSubmit) &&
                phoneError &&
                "border-destructive ring-1 ring-destructive",
            )}
            required
          />
          {(touchedFields.phone || hasAttemptedSubmit) && phoneError && (
            <p className="mt-1 text-xs font-medium text-destructive">{phoneError}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.bio.contact.personalEmailLabel")}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Input
            type="email"
            placeholder={t("employees:directoryWizard.wizard.bio.contact.personalEmailPlaceholder")}
            value={formData.email}
            onChange={(e) => {
              updateField("email", e.target.value)
            }}
            onBlur={() => {
              handleBlur("email")
            }}
            className={cn(
              "rounded-full",
              (touchedFields.email || hasAttemptedSubmit) &&
                emailError &&
                "border-destructive ring-1 ring-destructive",
            )}
            required
          />
          {(touchedFields.email || hasAttemptedSubmit) && emailError && (
            <p className="mt-1 text-xs font-medium text-destructive">{emailError}</p>
          )}
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.bio.contact.currentAddressLabel")}
          </Label>
          <Input
            placeholder={t(
              "employees:directoryWizard.wizard.bio.contact.currentAddressPlaceholder",
            )}
            value={formData.currentAddress}
            onChange={(e) => {
              updateField("currentAddress", e.target.value)
            }}
            className="rounded-full"
          />
        </div>
      </div>
    </CollapsibleSection>
  )
}
