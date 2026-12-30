import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getRoleLabel } from "@/config/entities/employee.config"
import type { EmployeeEditFormValues } from "@/hooks/employees/employee-edit-form.schema"
import { useLocale } from "@/hooks/use-locale"
import type { IRole } from "@/types/security.types"

import type { FieldErrors, UseFormRegister } from "react-hook-form"

/** Props contract for `EmployeeEditAccountSection`. */
export interface IEmployeeEditAccountSectionProps {
  register: UseFormRegister<EmployeeEditFormValues>
  errors: FieldErrors<EmployeeEditFormValues>
  selectedRoleIds: string[]
  employeeRoles?: Array<{ id: string; name: string }>
  allRoles?: { data: IRole[] }
  onRoleSelectionChange: (roleIds: string[]) => void
}

/**
 * Renders the account credentials (username, email) and RBAC role selector section
 * inside `EmployeeEditDrawer`.
 *
 * @param props - Form register/errors, assigned roles, role catalog, and change handler (`IEmployeeEditAccountSectionProps`).
 */
export function EmployeeEditAccountSection({
  register,
  errors,
  selectedRoleIds,
  employeeRoles,
  allRoles,
  onRoleSelectionChange,
}: IEmployeeEditAccountSectionProps) {
  const { t } = useLocale()

  return (
    <section>
      <h3 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        {t("employees:directoryWizard.editDrawer.accountSection.title")}
      </h3>
      <div className="border border-border rounded-xl p-4 bg-card space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="username" className="text-[12px] text-muted-foreground">
              {t("employees:directoryWizard.editDrawer.accountSection.usernameLabel")}
            </Label>
            <Input
              id="username"
              {...register("username")}
              className={`bg-background ${errors.username ? "border-destructive" : ""}`}
            />
            {errors.username && (
              <p className="text-xs text-destructive">{errors.username.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-[12px] text-muted-foreground">
              {t("employees:directoryWizard.editDrawer.accountSection.emailLabel")}
            </Label>
            <Input
              id="email"
              type="email"
              {...register("email")}
              className={`bg-background ${errors.email ? "border-destructive" : ""}`}
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[12px] text-muted-foreground">
            {t("employees:directoryWizard.editDrawer.accountSection.rolesLabel")}
          </Label>
          <Select
            value={selectedRoleIds[0] || (employeeRoles?.[0]?.id ?? "none")}
            onValueChange={(val) => {
              onRoleSelectionChange(val === "none" ? [] : [val])
            }}
          >
            <SelectTrigger className="bg-background">
              <SelectValue
                placeholder={t(
                  "employees:directoryWizard.editDrawer.accountSection.rolePlaceholder",
                )}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">
                {t("employees:directoryWizard.editDrawer.accountSection.noRoleOption")}
              </SelectItem>
              {allRoles?.data.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {getRoleLabel(role.name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </section>
  )
}
