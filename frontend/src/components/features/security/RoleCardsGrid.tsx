import { CardsGrid } from "@/components/common"
import { Button } from "@/components/ui/button"
import type { IRole } from "@/types/security.types"

import { AlertTriangle, RefreshCw } from "lucide-react"

import { RoleCard } from "./RoleCard"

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
 * Presenter component displaying roles via standardized CardsGrid primitive.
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
      renderItem={(role) => (
        <RoleCard
          role={role}
          onOpenDetail={onOpenDetail}
          onOpenEdit={onOpenEdit}
          onDeleteRole={onDeleteRole}
        />
      )}
    />
  )
}
