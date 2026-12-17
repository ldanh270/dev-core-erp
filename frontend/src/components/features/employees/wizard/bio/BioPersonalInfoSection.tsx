import { DatePicker } from "@/components/common"
import { CollapsibleSection } from "@/components/features/employees/wizard/bio/CollapsibleSection"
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
import { cn } from "@/lib/utils"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"

import { useState } from "react"

import { Image as ImageIcon, User } from "lucide-react"

/** Props accepted by `BioPersonalInfoSection`. */
export interface IBioPersonalInfoSectionProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  touchedFields: Record<string, boolean>
  handleBlur: (field: string) => void
  hasAttemptedSubmit?: boolean
  fullNameError?: string | null
}

/** Personal identity, demographic, permanent address, and ID document section in the bio tab. */
export function BioPersonalInfoSection({
  formData,
  updateField,
  touchedFields,
  handleBlur,
  hasAttemptedSubmit,
  fullNameError,
}: IBioPersonalInfoSectionProps) {
  const { t } = useLocale()
  const [openPersonal, setOpenPersonal] = useState(true)

  return (
    <CollapsibleSection
      title={t("employees:directoryWizard.wizard.bio.personal.title")}
      isOpen={openPersonal}
      onToggle={() => {
        setOpenPersonal(!openPersonal)
      }}
    >
      <div className="flex flex-col items-start gap-6 md:flex-row">
        <div className="flex flex-col items-center gap-2">
          <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-dashed border-border bg-muted/30">
            <User size={36} className="text-muted-foreground" />
          </div>
        </div>

        <div className="grid w-full flex-1 grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.bio.personal.fullNameLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              placeholder={t("employees:directoryWizard.wizard.bio.personal.fullNamePlaceholder")}
              value={formData.fullName}
              onChange={(e) => {
                updateField("fullName", e.target.value)
              }}
              onBlur={() => {
                handleBlur("fullName")
              }}
              className={cn(
                "rounded-full",
                (touchedFields.fullName || hasAttemptedSubmit) &&
                  fullNameError &&
                  "border-destructive ring-1 ring-destructive",
              )}
              required
            />
            {(touchedFields.fullName || hasAttemptedSubmit) && fullNameError && (
              <p className="mt-1 text-xs font-medium text-destructive">{fullNameError}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.bio.personal.genderLabel")}
            </Label>
            <Select
              value={formData.gender}
              onValueChange={(val) => {
                updateField("gender", val)
              }}
            >
              <SelectTrigger className="rounded-full">
                <SelectValue
                  placeholder={t("employees:directoryWizard.wizard.bio.personal.genderPlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">
                  {t("employees:directoryWizard.wizard.bio.personal.genderMale")}
                </SelectItem>
                <SelectItem value="female">
                  {t("employees:directoryWizard.wizard.bio.personal.genderFemale")}
                </SelectItem>
                <SelectItem value="other">
                  {t("employees:directoryWizard.wizard.bio.personal.genderOther")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.bio.personal.dateOfBirthLabel")}
            </Label>
            <DatePicker
              value={formData.dateOfBirth || null}
              onChange={(val) => {
                updateField("dateOfBirth", val || "")
              }}
              placeholder={t(
                "employees:directoryWizard.wizard.bio.personal.dateOfBirthPlaceholder",
              )}
            />
          </div>

          <div className="space-y-1.5 md:col-span-3">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.bio.personal.placeOfBirthLabel")}
            </Label>
            <Input
              placeholder={t(
                "employees:directoryWizard.wizard.bio.personal.placeOfBirthPlaceholder",
              )}
              value={formData.placeOfBirth}
              onChange={(e) => {
                updateField("placeOfBirth", e.target.value)
              }}
              className="rounded-full"
            />
          </div>
        </div>
      </div>

      <div className="h-px bg-border/60" />

      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.bio.personal.nationalIdLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.bio.personal.nationalIdPlaceholder")}
            value={formData.nationalId}
            onChange={(e) => {
              updateField("nationalId", e.target.value)
            }}
            className="rounded-full"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.bio.personal.idIssueDateLabel")}
          </Label>
          <DatePicker
            value={formData.idIssueDate || null}
            onChange={(val) => {
              updateField("idIssueDate", val || "")
            }}
            placeholder={t("employees:directoryWizard.wizard.bio.personal.idIssueDatePlaceholder")}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.bio.personal.idIssuePlaceLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.bio.personal.idIssuePlacePlaceholder")}
            value={formData.idIssuePlace}
            onChange={(e) => {
              updateField("idIssuePlace", e.target.value)
            }}
            className="rounded-full"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.bio.personal.maritalStatusLabel")}
          </Label>
          <Select
            value={formData.maritalStatus}
            onValueChange={(val) => {
              updateField("maritalStatus", val)
            }}
          >
            <SelectTrigger className="rounded-full">
              <SelectValue
                placeholder={t(
                  "employees:directoryWizard.wizard.bio.personal.maritalStatusPlaceholder",
                )}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="single">
                {t("employees:directoryWizard.wizard.bio.personal.maritalSingle")}
              </SelectItem>
              <SelectItem value="married">
                {t("employees:directoryWizard.wizard.bio.personal.maritalMarried")}
              </SelectItem>
              <SelectItem value="other">
                {t("employees:directoryWizard.wizard.bio.personal.maritalOther")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="h-px bg-border/60" />

      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.bio.personal.permanentAddressLabel")}
          </Label>
          <Input
            placeholder={t(
              "employees:directoryWizard.wizard.bio.personal.permanentAddressPlaceholder",
            )}
            value={formData.permanentAddress}
            onChange={(e) => {
              updateField("permanentAddress", e.target.value)
            }}
            className="rounded-full"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.bio.personal.provinceLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.bio.personal.provincePlaceholder")}
            value={formData.province}
            onChange={(e) => {
              updateField("province", e.target.value)
            }}
            className="rounded-full"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.bio.personal.districtLabel")}
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.bio.personal.districtPlaceholder")}
            value={formData.district}
            onChange={(e) => {
              updateField("district", e.target.value)
            }}
            className="rounded-full"
          />
        </div>
      </div>

      <div className="h-px bg-border/60" />

      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-foreground">
          {t("employees:directoryWizard.wizard.bio.personal.idPhotosTitle")}
        </h3>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              {t("employees:directoryWizard.wizard.bio.personal.idFrontLabel")}
            </Label>
            <div className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/10 transition-colors hover:bg-muted/20">
              <ImageIcon className="mb-1 h-7 w-7 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.personal.idFrontUpload")}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              {t("employees:directoryWizard.wizard.bio.personal.idBackLabel")}
            </Label>
            <div className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/10 transition-colors hover:bg-muted/20">
              <ImageIcon className="mb-1 h-7 w-7 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {t("employees:directoryWizard.wizard.bio.personal.idBackUpload")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>
  )
}
