import { FamilyMemberCard } from "@/components/features/employees/wizard/family/FamilyMemberCard"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { IFamilyMemberItem } from "@/types/employee-wizard.types"

import { ChevronDown, ChevronUp, PlusCircle } from "lucide-react"

/** Props contract for `FamilyMembersSection`. */
export interface IFamilyMembersSectionProps {
  familyMembers: IFamilyMemberItem[]
  isOpen: boolean
  onToggle: () => void
  onAddMember: () => void
  onUpdateMember: (id: string, field: keyof IFamilyMemberItem, value: string | boolean) => void
  onRemoveMember: (id: string) => void
}

/**
 * Renders the collapsible list of employee family members with empty-state prompt and add button
 * inside `FamilyTab`.
 *
 * @param props - Family member list, accordion state, and list mutation callbacks (`IFamilyMembersSectionProps`).
 */
export function FamilyMembersSection({
  familyMembers,
  isOpen,
  onToggle,
  onAddMember,
  onUpdateMember,
  onRemoveMember,
}: IFamilyMembersSectionProps) {
  const { t } = useLocale()

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <div className="px-6 py-4 flex items-center justify-between bg-muted/50 border-b border-border">
        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-2 font-semibold text-sm text-foreground cursor-pointer"
        >
          <span className="text-muted-foreground">
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
          <h2 className="font-semibold text-foreground">
            {t("employees:directoryWizard.wizard.family.membersTitle")}
          </h2>
        </button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onAddMember}
          className="text-primary hover:text-primary/90 text-xs font-semibold gap-1 rounded-full"
        >
          <PlusCircle size={15} /> {t("employees:directoryWizard.wizard.family.addMember")}
        </Button>
      </div>

      {isOpen && (
        <div className="p-6">
          {familyMembers.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-xs text-muted-foreground italic mb-2">
                {t("employees:directoryWizard.wizard.family.emptyMembers")}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onAddMember}
                className="rounded-full text-xs"
              >
                {t("employees:directoryWizard.wizard.family.addMemberRow")}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {familyMembers.map((member, idx) => (
                <FamilyMemberCard
                  key={member.id}
                  member={member}
                  index={idx}
                  onUpdateMember={onUpdateMember}
                  onRemoveMember={onRemoveMember}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
