import { DatePicker } from "@/components/common"
import { Button } from "@/components/ui/button"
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
import type { IFamilyMemberItem } from "@/types/employee-wizard.types"

import { Trash2 } from "lucide-react"

/** Props contract for `FamilyMemberCard`. */
export interface IFamilyMemberCardProps {
  member: IFamilyMemberItem
  index: number
  onUpdateMember: (id: string, field: keyof IFamilyMemberItem, value: string | boolean) => void
  onRemoveMember: (id: string) => void
}

/**
 * Renders an editable card for a single family member including identity fields
 * and tax-dependent checkbox inside `FamilyMembersSection`.
 *
 * @param props - Member record, 0-based index, and field mutation/removal handlers (`IFamilyMemberCardProps`).
 */
export function FamilyMemberCard({
  member,
  index,
  onUpdateMember,
  onRemoveMember,
}: IFamilyMemberCardProps) {
  const { t } = useLocale()

  return (
    <div className="p-4 border border-border/70 rounded-xl bg-card/40 space-y-3 relative">
      <div className="flex items-center justify-between border-b border-border/50 pb-2">
        <span className="text-xs font-mono font-semibold text-muted-foreground">#{index + 1}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemoveMember(member.id)}
          className="h-7 px-2 text-destructive hover:bg-destructive/10 gap-1 text-xs rounded-full"
        >
          <Trash2 size={13} /> {t("employees:directoryWizard.wizard.family.delete")}
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="space-y-1">
          <Label className="text-[11px] font-medium text-muted-foreground">
            {t("employees:directoryWizard.wizard.family.relationshipLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.relationshipPlaceholder")}
            value={member.relationship}
            onChange={(e) => onUpdateMember(member.id, "relationship", e.target.value)}
            className="rounded-full text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label className="text-[11px] font-medium text-muted-foreground">
            {t("employees:directoryWizard.wizard.family.nationalIdLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.nationalIdPlaceholder")}
            value={member.nationalId}
            onChange={(e) => onUpdateMember(member.id, "nationalId", e.target.value)}
            className="rounded-full text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label className="text-[11px] font-medium text-muted-foreground">
            {t("employees:directoryWizard.wizard.family.genderLabel")}
          </Label>
          <Select
            value={member.gender}
            onValueChange={(val) => onUpdateMember(member.id, "gender", val)}
          >
            <SelectTrigger className="rounded-full text-xs">
              <SelectValue
                placeholder={t("employees:directoryWizard.wizard.family.genderPlaceholder")}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">
                {t("employees:directoryWizard.wizard.family.genderMale")}
              </SelectItem>
              <SelectItem value="female">
                {t("employees:directoryWizard.wizard.family.genderFemale")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label className="text-[11px] font-medium text-muted-foreground">
            {t("employees:directoryWizard.wizard.family.dateOfBirthLabel")}
          </Label>
          <DatePicker
            value={member.dateOfBirth || null}
            onChange={(val) => onUpdateMember(member.id, "dateOfBirth", val || "")}
            size="sm"
            placeholder={t("employees:directoryWizard.wizard.family.dateOfBirthPlaceholder")}
          />
        </div>

        <div className="space-y-1">
          <Label className="text-[11px] font-medium text-muted-foreground">
            {t("employees:directoryWizard.wizard.family.nationalityLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.nationalityPlaceholder")}
            value={member.nationality}
            onChange={(e) => onUpdateMember(member.id, "nationality", e.target.value)}
            className="rounded-full text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label className="text-[11px] font-medium text-muted-foreground">
            {t("employees:directoryWizard.wizard.family.ethnicityLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.ethnicityPlaceholder")}
            value={member.ethnicity}
            onChange={(e) => onUpdateMember(member.id, "ethnicity", e.target.value)}
            className="rounded-full text-xs"
          />
        </div>

        <div className="space-y-1 sm:col-span-2">
          <Label className="text-[11px] font-medium text-muted-foreground">
            {t("employees:directoryWizard.wizard.family.birthAddressLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.family.birthAddressPlaceholder")}
            value={member.birthAddress}
            onChange={(e) => onUpdateMember(member.id, "birthAddress", e.target.value)}
            className="rounded-full text-xs"
          />
        </div>

        <div className="sm:col-span-4 flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id={`dependent-${member.id}`}
            checked={member.isDependent}
            onChange={(e) => onUpdateMember(member.id, "isDependent", e.target.checked)}
            className="size-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
          />
          <Label htmlFor={`dependent-${member.id}`} className="text-xs cursor-pointer font-medium">
            {t("employees:directoryWizard.wizard.family.isDependentLabel")}
          </Label>
        </div>
      </div>
    </div>
  )
}
