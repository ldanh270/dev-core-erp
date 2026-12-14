import { CardsGrid, EntityCard, ErrorState, QueryState } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { ROLE_LABELS } from "@/config/entities/employee.config"
import type { IRole } from "@/types/security.types"

import { RefreshCw, Shield, ShieldCheck } from "lucide-react"

/** Props for the role permissions cards grid. */
export interface IRolePermissionsGridProps {
  roles?: IRole[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  onOpenRoleDetail: (role: IRole) => void
}

/**
 * Presenter component displaying role permissions via standardized `QueryState`, `CardsGrid`, and `EntityCard`.
 */
export function RolePermissionsGrid({
  roles = [],
  isLoading,
  isError,
  onRetry,
  onOpenRoleDetail,
}: IRolePermissionsGridProps) {
  return (
    <QueryState
      isLoading={isLoading}
      isError={isError}
      loadingFallback={
        <div className="py-20 flex flex-col items-center justify-center">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground mt-4">Đang tải danh sách vai trò...</p>
        </div>
      }
      errorFallback={
        <ErrorState
          title="Lỗi tải dữ liệu"
          description="Không thể tải thông tin vai trò. Vui lòng thử lại sau."
          onRetry={onRetry}
        />
      }
    >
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
                  <span className="font-semibold text-foreground">
                    {role.permissionsCount ?? 0}
                  </span>{" "}
                  quyền được gán
                </span>
              }
              onDetail={() => onOpenRoleDetail(role)}
              detailLabel="Cấu hình quyền"
            />
          )
        }}
      />
    </QueryState>
  )
}
