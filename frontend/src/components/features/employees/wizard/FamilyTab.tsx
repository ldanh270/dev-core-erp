import { FamilyMembersSection } from "@/components/features/employees/wizard/family/FamilyMembersSection"
import { HouseholdInfoSection } from "@/components/features/employees/wizard/family/HouseholdInfoSection"
import { useFamilyTab } from "@/hooks/employees/use-family-tab"
import type { IEmployeeWizardFormData, IFamilyMemberItem } from "@/types/employee-wizard.types"

/** Props contract for `FamilyTab`. */
export interface IFamilyTabProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  addFamilyMember: () => void
  updateFamilyMember: (id: string, field: keyof IFamilyMemberItem, value: string | boolean) => void
  removeFamilyMember: (id: string) => void
}

/**
 * Composes the household registry and family members sections for the employee creation wizard.
 * UI only; section expansion state lives in `useFamilyTab`.
 *
 * @param props - Wizard form values and family-member CRUD handlers (`IFamilyTabProps`).
 */
export function FamilyTab({
  formData,
  updateField,
  addFamilyMember,
  updateFamilyMember,
  removeFamilyMember,
}: IFamilyTabProps) {
  const { openHouseholdInfo, toggleHouseholdInfo, openMembers, toggleMembers } = useFamilyTab()

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <HouseholdInfoSection
        formData={formData}
        updateField={updateField}
        isOpen={openHouseholdInfo}
        onToggle={toggleHouseholdInfo}
      />
      <FamilyMembersSection
        familyMembers={formData.familyMembers}
        isOpen={openMembers}
        onToggle={toggleMembers}
        onAddMember={addFamilyMember}
        onUpdateMember={updateFamilyMember}
        onRemoveMember={removeFamilyMember}
      />
    </div>
  )
}
