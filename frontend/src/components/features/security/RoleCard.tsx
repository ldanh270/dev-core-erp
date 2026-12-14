import { EntityCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { ROLE_LABELS } from "@/config/entities/employee.config"
import type { IRole } from "@/types/security.types"

import { Edit2, Shield, ShieldAlert, ShieldCheck, Trash2, User, Users } from "lucide-react"

export interface IRoleCardProps {
  role: IRole
  onOpenDetail: (role: IRole) => void
  onOpenEdit: (role: IRole) => void
  onDeleteRole: (roleId: string) => void
}

const ROLE_ICON_MAP: Record<string, typeof Shield> = {
  admin: ShieldAlert,
  general_manager: ShieldCheck,
  hr_manager: Shield,
  team_leader: Users,
  employee: User,
}

export function RoleCard({ role, onOpenDetail, onOpenEdit, onDeleteRole }: IRoleCardProps) {
  const Icon = ROLE_ICON_MAP[role.name] || Shield
  const isSystem = role.isSystem
  const roleTitle = ROLE_LABELS[role.name] || role.name

  return (
    <EntityCard
      icon={<Icon size={20} />}
      code={role.name}
      title={roleTitle}
      badges={[
        role.isDefault && { label: "Mặc định", variant: "success" },
        isSystem && { label: "Hệ thống", variant: "info" },
      ]}
      description={role.description}
      meta={{
        label: "Nhân sự",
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
              aria-label={`Chỉnh sửa vai trò ${roleTitle}`}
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
              aria-label={`Xóa vai trò ${roleTitle}`}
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
