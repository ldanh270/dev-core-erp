import { CardsGrid, ErrorState, QueryState } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import type { IRole } from "@/types/security.types"

import { RefreshCw } from "lucide-react"

import { RoleCard } from "./RoleCard"
import type { RoleDetailTab } from "./RoleDetailDrawer"

/** Props for the role cards grid presenter. */
export interface IRoleCardsGridProps {
  roles: IRole[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  onOpenDetail: (role: IRole, tab?: RoleDetailTab) => void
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
  const { t } = useLocale()

  return (
    <QueryState
      isLoading={isLoading}
      isError={isError}
      loadingFallback={
        <div className="py-20 flex flex-col items-center justify-center">
          <RefreshCw className="size-8  animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground mt-4">
            {t("security:accessLogs.roles.loading")}
          </p>
        </div>
      }
      errorFallback={
        <ErrorState
          title={t("security:accessLogs.common.loadErrorTitle")}
          description={t("security:accessLogs.roles.errorDescription")}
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
