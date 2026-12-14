import { CardsGrid, EntityCard } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ROLE_LABELS } from "@/config/entities/employee.config"
import type { IRole } from "@/types/security.types"

import { AlertTriangle, RefreshCw, Shield, ShieldCheck } from "lucide-react"

export interface IRolePermissionsGridProps {
  roles?: IRole[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  onOpenRoleDetail: (role: IRole) => void
}

/**
 * Presenter component displaying role permissions via standardized CardsGrid and EntityCard primitives.
 */
export function RolePermissionsGrid({
  roles = [],
  isLoading,
  isError,
  onRetry,
  onOpenRoleDetail,
}: IRolePermissionsGridProps) {
  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground mt-4">Đang tải danh sách vai trò...</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-6 text-center">
        <AlertTriangle className="h-10 w-10 text-destructive mx-auto mb-4" />
        <h2 className="text-lg font-bold text-destructive">Lỗi tải dữ liệu</h2>
        <p className="text-sm text-muted-foreground mt-2">
          Không thể tải thông tin vai trò. Vui lòng thử lại sau.
        </p>
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          Thử lại
        </Button>
      </div>
    )
  }

  return (
    <CardsGrid<IRole>
      items={roles}
      keyExtractor={(role) => role.id}
      minItemWidth={280}
      emptyState={{
        icon: Shield,
        title: "Chưa có vai trò nào",
        description: "Không có vai trò nào được đăng ký trên hệ thống.",
      }}
      renderItem={(role) => {
        const isSystemAdmin = role.isSystem && role.name === "admin"
        const roleTitle = ROLE_LABELS[role.name] || role.name

        return (
          <EntityCard
            icon={isSystemAdmin ? <ShieldCheck size={20} /> : <Shield size={20} />}
            status={
              role.isSystem ? (
                <Badge
                  variant="outline"
                  className="rounded-full text-xs font-semibold px-2 py-0.5 border-sky-500/30 text-sky-600 bg-sky-500/10 dark:text-sky-400 font-mono"
                >
                  SYSTEM
                </Badge>
              ) : undefined
            }
            title={roleTitle}
            description={role.description || "Không có mô tả cho vai trò này."}
            meta={
              <span className="text-xs text-muted-foreground font-medium truncate">
                Có{" "}
                <span className="font-semibold text-foreground">{role.permissionsCount ?? 0}</span>{" "}
                quyền được gán
              </span>
            }
            onDetail={() => {
              onOpenRoleDetail(role)
            }}
            detailLabel="Cấu hình quyền"
          />
        )
      }}
    />
  )
}
