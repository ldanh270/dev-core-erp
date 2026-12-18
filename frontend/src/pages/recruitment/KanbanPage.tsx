import { BoardPageLayout, QueryState } from "@/components/common"
import { KanbanAddColumnButton } from "@/components/features/recruitment/KanbanAddColumnButton"
import { KanbanBoardSkeleton } from "@/components/features/recruitment/KanbanBoardSkeleton"
import { KanbanContent } from "@/components/features/recruitment/KanbanContent"
import { KanbanEmptySelectionState } from "@/components/features/recruitment/KanbanEmptySelectionState"
import { KanbanErrorState } from "@/components/features/recruitment/KanbanErrorState"
import { useKanbanManagement } from "@/hooks/recruitment/use-kanban-management"
import { useLocale } from "@/hooks/use-locale"

/**
 * Props for {@link KanbanPage} component.
 */
export interface IKanbanPageProps {
  /** Optional job posting ID to load specific posting Kanban board. */
  postingId?: string
  /** Optional requisition ID to load requisition-level aggregate Kanban board. */
  requisitionId?: string
  /** Whether the board is rendered embedded inside another page tab. */
  embedded?: boolean
}

/**
 * Tier 2 Page Orchestrator for recruitment Kanban boards.
 * Declaratively composes `QueryState` with `BoardPageLayout` and `KanbanContent`.
 */
export default function KanbanPage({
  postingId: givenPostingId,
  requisitionId = "",
  embedded = false,
}: IKanbanPageProps) {
  const { t } = useLocale()
  const { hasTarget, selectedApplicationId, setSelectedApplicationId, board, handleOpenAddColumn } =
    useKanbanManagement({ givenPostingId, requisitionId })

  const content = (
    <QueryState
      isLoading={board.isLoadingStatuses || board.isLoadingTasks}
      isError={board.isError}
      isEmpty={!hasTarget}
      loadingFallback={<KanbanBoardSkeleton />}
      errorFallback={<KanbanErrorState onRetry={() => void board.refetch()} />}
      emptyFallback={<KanbanEmptySelectionState />}
    >
      <KanbanContent
        board={board}
        selectedApplicationId={selectedApplicationId}
        setSelectedApplicationId={setSelectedApplicationId}
        embedded={embedded}
      />
    </QueryState>
  )

  return embedded ? (
    content
  ) : (
    <BoardPageLayout
      title={t("recruitment:candidatesKanban.kanban.page.title")}
      description={t("recruitment:candidatesKanban.kanban.page.description")}
      actions={
        board.canManageStages ? <KanbanAddColumnButton onClick={handleOpenAddColumn} /> : undefined
      }
    >
      {content}
    </BoardPageLayout>
  )
}
