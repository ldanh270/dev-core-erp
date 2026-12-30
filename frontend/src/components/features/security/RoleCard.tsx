import { EntityCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { IRole } from "@/types/security.types"
import { resolveRoleTitle } from "@/utils/security/resolve-role-title"

import { Edit2, Shield, ShieldAlert, ShieldCheck, Trash2, User, Users } from "lucide-react"

import type { RoleDetailTab } from "./RoleDetailDrawer"

/** Props for a single RBAC role summary card. */
export interface IRoleCardProps {
  role: IRole
  onOpenDetail: (role: IRole, tab?: RoleDetailTab) => void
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

/** Renders a summary card for an RBAC role showing assigned permission counts, badges, and management actions. */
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
      meta={
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="flex flex-col text-left transition-colors hover:text-primary cursor-pointer"
            onClick={(e) => {
              e.stopPropagation()
              onOpenDetail(role, "permissions")
            }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
              {t("security:accessLogs.roles.card.permissionsLabel")}
            </span>
            <span className="text-lg/tight font-extrabold text-foreground tabular-nums">
              {role.permissionsCount ?? 0}
            </span>
          </button>
          <button
            type="button"
            className="flex flex-col text-left transition-colors hover:text-primary cursor-pointer"
            onClick={(e) => {
              e.stopPropagation()
              onOpenDetail(role, "members")
            }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
              {t("security:accessLogs.roles.card.membersLabel")}
            </span>
            <span className="text-lg/tight font-extrabold text-foreground tabular-nums">
              {role.employeesCount ?? 0}
            </span>
          </button>
        </div>
      }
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
      detailLabel={t("security:accessLogs.roles.card.manageAction")}
      onDetail={() => {
        onOpenDetail(role, "permissions")
      }}
    />
  )
}
