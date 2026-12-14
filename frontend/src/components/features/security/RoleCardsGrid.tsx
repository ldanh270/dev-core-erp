import { CardsGrid, ErrorState, QueryState } from "@/components/common"
import type { IRole } from "@/types/security.types"

import { RefreshCw } from "lucide-react"

import { RoleCard } from "./RoleCard"

/** Props for the role cards grid presenter. */
export interface IRoleCardsGridProps {
  roles: IRole[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  onOpenDetail: (role: IRole) => void
  onOpenEdit: (role: IRole) => void
  onDeleteRole: (roleId: string) => void
}

/**
 * Presenter component displaying roles via standardized `QueryState` and `CardsGrid` primitives.
 */
export function RoleCardsGrid({
  roles,
  isLoading,
  isError,
  onRetry,
  onOpenDetail,
  onOpenEdit,
  onDeleteRole,
}: IRoleCardsGridProps) {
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
        renderItem={(role) => (
          <RoleCard
            role={role}
            onOpenDetail={onOpenDetail}
            onOpenEdit={onOpenEdit}
            onDeleteRole={onDeleteRole}
          />
        )}
      />
    </QueryState>
  )
}
