import { CollapsibleSection } from "@/components/features/employees/wizard/bio/CollapsibleSection"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"

/** Props contract for `HouseholdInfoSection`. */
export interface IHouseholdInfoSectionProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  isOpen: boolean
  onToggle: () => void
}

/**
 * Renders the collapsible household registry card (book code, household head details, and address)
 * inside `FamilyTab`.
 *
 * @param props - Wizard form values, field updater, and accordion controls (`IHouseholdInfoSectionProps`).
 */
export function HouseholdInfoSection({
  formData,
  updateField,
  isOpen,
  onToggle,
}: IHouseholdInfoSectionProps) {
  const { t } = useLocale()

  return (
    <CollapsibleSection
      title={t("employees:directoryWizard.wizard.family.householdTitle")}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.family.familyCodeLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.familyCodePlaceholder")}
            value={formData.familyCode}
            onChange={(e) => updateField("familyCode", e.target.value)}
            className="rounded-full"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.family.headFullNameLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.headFullNamePlaceholder")}
            value={formData.headFullName}
            onChange={(e) => updateField("headFullName", e.target.value)}
            className="rounded-full"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.family.headPhoneLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.headPhonePlaceholder")}
            value={formData.headPhone}
            onChange={(e) => updateField("headPhone", e.target.value)}
            className="rounded-full"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.family.headNationalIdLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.headNationalIdPlaceholder")}
            value={formData.headNationalId}
            onChange={(e) => updateField("headNationalId", e.target.value)}
            className="rounded-full"
          />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.family.householdAddressLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.householdAddressPlaceholder")}
            value={formData.householdAddress}
            onChange={(e) => updateField("householdAddress", e.target.value)}
            className="rounded-full"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.family.provinceLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.provincePlaceholder")}
            value={formData.householdProvince}
            onChange={(e) => updateField("householdProvince", e.target.value)}
            className="rounded-full"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.family.districtLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.districtPlaceholder")}
            value={formData.householdDistrict}
            onChange={(e) => updateField("householdDistrict", e.target.value)}
            className="rounded-full"
          />
        </div>
      </div>
    </CollapsibleSection>
  )
}
