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
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"
import type { IRole } from "@/types/security.types"

/** Props contract for `JobAccountSection`. */
export interface IJobAccountSectionProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  roles: IRole[]
  isOpen: boolean
  onToggle: () => void
}

/**
 * Renders the collapsible account credentials, RBAC role group, and auto-generation toggle section
 * inside `JobTab`.
 *
 * @param props - Wizard form values, available roles, and accordion toggle controls (`IJobAccountSectionProps`).
 */
export function JobAccountSection({
  formData,
  updateField,
  roles,
  isOpen,
  onToggle,
}: IJobAccountSectionProps) {
  const { t } = useLocale()

  return (
    <CollapsibleSection
      title={t("employees:directoryWizard.wizard.job.accountInfoTitle")}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.job.usernameLabel")}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Input
            placeholder={t("employees:directoryWizard.wizard.job.usernamePlaceholder")}
            value={formData.username}
            onChange={(e) => updateField("username", e.target.value)}
            disabled={formData.autoGenUsername}
            className="rounded-full bg-muted/30"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.job.passwordLabel")}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Input
            type="password"
            value={formData.password}
            onChange={(e) => updateField("password", e.target.value)}
            disabled={formData.autoGenPassword}
            className="rounded-full bg-muted/30"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">
            {t("employees:directoryWizard.wizard.job.roleGroupLabel")}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Select value={formData.role} onValueChange={(val) => updateField("role", val)}>
            <SelectTrigger className="rounded-full">
              <SelectValue
                placeholder={t("employees:directoryWizard.wizard.job.roleGroupPlaceholder")}
              />
            </SelectTrigger>
            <SelectContent>
              {roles.length > 0 ? (
                roles.map((r) => (
                  <SelectItem key={r.id} value={r.name}>
                    {r.name}
                  </SelectItem>
                ))
              ) : (
                <>
                  <SelectItem value="employee">
                    {t("employees:directoryWizard.wizard.job.fallbackRoles.employee")}
                  </SelectItem>
                  <SelectItem value="hr_manager">
                    {t("employees:directoryWizard.wizard.job.fallbackRoles.hrManager")}
                  </SelectItem>
                  <SelectItem value="admin">
                    {t("employees:directoryWizard.wizard.job.fallbackRoles.admin")}
                  </SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="autoGenUsername"
            checked={formData.autoGenUsername}
            onChange={(e) => updateField("autoGenUsername", e.target.checked)}
            className="size-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
          />
          <Label
            htmlFor="autoGenUsername"
            className="text-xs font-medium text-foreground cursor-pointer"
          >
            {t("employees:directoryWizard.wizard.job.autoGenUsernameLabel")}
          </Label>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="autoGenPassword"
            checked={formData.autoGenPassword}
            onChange={(e) => updateField("autoGenPassword", e.target.checked)}
            className="size-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
          />
          <Label
            htmlFor="autoGenPassword"
            className="text-xs font-medium text-foreground cursor-pointer"
          >
            {t("employees:directoryWizard.wizard.job.autoGenPasswordLabel")}
          </Label>
        </div>
      </div>
    </CollapsibleSection>
  )
}
