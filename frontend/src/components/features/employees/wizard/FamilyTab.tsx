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
import type { IEmployeeWizardFormData, IFamilyMemberItem } from "@/types/employee-wizard.types"

import { useState } from "react"

import { ChevronDown, ChevronUp, PlusCircle, Trash2 } from "lucide-react"

interface IFamilyTabProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  addFamilyMember: () => void
  updateFamilyMember: (id: string, field: keyof IFamilyMemberItem, value: string | boolean) => void
  removeFamilyMember: (id: string) => void
}

export function FamilyTab({
  formData,
  updateField,
  addFamilyMember,
  updateFamilyMember,
  removeFamilyMember,
}: IFamilyTabProps) {
  useLocale()

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <HouseholdInfoSection formData={formData} updateField={updateField} />
      <FamilyMembersSection
        familyMembers={formData.familyMembers}
        addFamilyMember={addFamilyMember}
        updateFamilyMember={updateFamilyMember}
        removeFamilyMember={removeFamilyMember}
      />
    </div>
  )
}

function HouseholdInfoSection({
  formData,
  updateField,
}: {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
}) {
  const { t } = useLocale()
  const [openFamilyInfo, setOpenFamilyInfo] = useState(true)

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <button
        type="button"
        onClick={() => {
          setOpenFamilyInfo(!openFamilyInfo)
        }}
        className="w-full px-6 py-4 flex items-center justify-between bg-muted/50 border-b border-border text-left font-semibold text-sm text-foreground"
      >
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            {openFamilyInfo ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
          <h2 className="font-semibold text-foreground">
            {t("employees:directoryWizard.wizard.family.householdTitle")}
          </h2>
        </div>
      </button>

      {openFamilyInfo && (
        <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.family.familyCodeLabel")}
            </Label>
            <Input
              placeholder={t("employees:directoryWizard.wizard.family.familyCodePlaceholder")}
              value={formData.familyCode}
              onChange={(e) => {
                updateField("familyCode", e.target.value)
              }}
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
              onChange={(e) => {
                updateField("headFullName", e.target.value)
              }}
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
              onChange={(e) => {
                updateField("headPhone", e.target.value)
              }}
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
              onChange={(e) => {
                updateField("headNationalId", e.target.value)
              }}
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
              onChange={(e) => {
                updateField("householdAddress", e.target.value)
              }}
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
              onChange={(e) => {
                updateField("householdProvince", e.target.value)
              }}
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
              onChange={(e) => {
                updateField("householdDistrict", e.target.value)
              }}
              className="rounded-full"
            />
          </div>
        </div>
      )}
    </div>
  )
}

function FamilyMembersSection({
  familyMembers,
  addFamilyMember,
  updateFamilyMember,
  removeFamilyMember,
}: {
  familyMembers: IFamilyMemberItem[]
  addFamilyMember: () => void
  updateFamilyMember: (id: string, field: keyof IFamilyMemberItem, value: string | boolean) => void
  removeFamilyMember: (id: string) => void
}) {
  const { t } = useLocale()
  const [openMembers, setOpenMembers] = useState(true)

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <div className="px-6 py-4 flex items-center justify-between bg-muted/50 border-b border-border">
        <button
          type="button"
          onClick={() => {
            setOpenMembers(!openMembers)
          }}
          className="flex items-center gap-2 font-semibold text-sm text-foreground"
        >
          <span className="text-muted-foreground">
            {openMembers ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
          <h2 className="font-semibold text-foreground">
            {t("employees:directoryWizard.wizard.family.membersTitle")}
          </h2>
        </button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={addFamilyMember}
          className="text-primary hover:text-primary/90 text-xs font-semibold gap-1 rounded-full"
        >
          <PlusCircle size={15} /> {t("employees:directoryWizard.wizard.family.addMember")}
        </Button>
      </div>

      {openMembers && (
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
                onClick={addFamilyMember}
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
                  updateFamilyMember={updateFamilyMember}
                  removeFamilyMember={removeFamilyMember}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function FamilyMemberCard({
  member,
  index,
  updateFamilyMember,
  removeFamilyMember,
}: {
  member: IFamilyMemberItem
  index: number
  updateFamilyMember: (id: string, field: keyof IFamilyMemberItem, value: string | boolean) => void
  removeFamilyMember: (id: string) => void
}) {
  const { t } = useLocale()

  return (
    <div className="p-4 border border-border/70 rounded-xl bg-card/40 space-y-3 relative">
      <div className="flex items-center justify-between border-b border-border/50 pb-2">
        <span className="text-xs font-mono font-semibold text-muted-foreground">#{index + 1}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            removeFamilyMember(member.id)
          }}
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
            onChange={(e) => {
              updateFamilyMember(member.id, "relationship", e.target.value)
            }}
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
            onChange={(e) => {
              updateFamilyMember(member.id, "nationalId", e.target.value)
            }}
            className="rounded-full text-xs"
          />
        </div>

        <div className="space-y-1">
          <Label className="text-[11px] font-medium text-muted-foreground">
            {t("employees:directoryWizard.wizard.family.genderLabel")}
          </Label>
          <Select
            value={member.gender}
            onValueChange={(val) => {
              updateFamilyMember(member.id, "gender", val)
            }}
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
            onChange={(val) => {
              updateFamilyMember(member.id, "dateOfBirth", val || "")
            }}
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
            onChange={(e) => {
              updateFamilyMember(member.id, "nationality", e.target.value)
            }}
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
            onChange={(e) => {
              updateFamilyMember(member.id, "ethnicity", e.target.value)
            }}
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
            onChange={(e) => {
              updateFamilyMember(member.id, "birthAddress", e.target.value)
            }}
            className="rounded-full text-xs"
          />
        </div>

        <div className="sm:col-span-4 flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id={`dependent-${member.id}`}
            checked={member.isDependent}
            onChange={(e) => {
              updateFamilyMember(member.id, "isDependent", e.target.checked)
            }}
            className="h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
          />
          <Label htmlFor={`dependent-${member.id}`} className="text-xs cursor-pointer font-medium">
            {t("employees:directoryWizard.wizard.family.isDependentLabel")}
          </Label>
        </div>
      </div>
    </div>
  )
}
