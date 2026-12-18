import { EntityCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { ROLE_LABELS } from "@/config/entities/employee.config"
import { useLocale } from "@/hooks/use-locale"
import type { IRole } from "@/types/security.types"

import { Edit2, Shield, ShieldAlert, ShieldCheck, Trash2, User, Users } from "lucide-react"

export interface IRoleCardProps {
  role: IRole
  onOpenDetail: (role: IRole) => void
  onOpenEdit: (role: IRole) => void
  onDeleteRole: (roleId: string) => void
}

function renderRoleIcon(roleName: string) {
  switch (roleName) {
    case "admin":
      return <ShieldAlert size={20} />
    case "general_manager":
      return <ShieldCheck size={20} />
    case "hr_manager":
      return <Shield size={20} />
    case "team_leader":
      return <Users size={20} />
    case "employee":
      return <User size={20} />
    default:
      return <Shield size={20} />
  }
}

function resolveRoleTitle(roleName: string): string {
  const localized = Reflect.get(ROLE_LABELS, roleName)
  return typeof localized === "string" ? localized : roleName
}

export function RoleCard({ role, onOpenDetail, onOpenEdit, onDeleteRole }: IRoleCardProps) {
  const { t } = useLocale()
  const isSystem = role.isSystem
  const roleTitle = resolveRoleTitle(role.name)

  return (
    <EntityCard
      icon={renderRoleIcon(role.name)}
      code={role.name}
      title={roleTitle}
      badges={[
        role.isDefault && {
          label: t("security:accessLogs.roles.badges.default"),
          variant: "success",
        },
        isSystem && { label: t("security:accessLogs.roles.badges.system"), variant: "info" },
      ]}
      description={role.description}
      meta={{
        label: t("security:accessLogs.roles.card.membersLabel"),
        value: role.employeesCount ?? 0,
      }}
      actions={
        <>
          {!isSystem && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full text-muted-foreground hover:text-primary cursor-pointer"
              onClick={(e) => {
                e.stopPropagation()
                onOpenEdit(role)
              }}
              aria-label={t("security:accessLogs.roles.card.editAria", { name: roleTitle })}
            >
              <Edit2 size={13} />
            </Button>
          )}
          {!isSystem && role.name !== "admin" && !role.isDefault && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full text-muted-foreground hover:text-destructive cursor-pointer"
              onClick={(e) => {
                e.stopPropagation()
                onDeleteRole(role.id)
              }}
              aria-label={t("security:accessLogs.roles.card.deleteAria", { name: roleTitle })}
            >
              <Trash2 size={13} />
            </Button>
          )}
        </>
      }
      onDetail={() => {
        onOpenDetail(role)
      }}
    />
  )
}
