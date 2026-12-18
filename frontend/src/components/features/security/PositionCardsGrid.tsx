import { EmptyState, PageCard, QueryState } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { IPosition } from "@/lib/api/position.api"

import { Briefcase, Edit2, Trash2 } from "lucide-react"

/** Props for PositionCardsGrid component. */
export interface IPositionCardsGridProps {
  positions: IPosition[]
  isLoading: boolean
  trackerLabels: Record<string, string>
  onOpenEdit: (pos: IPosition) => void
  onDelete: (id: string) => void
}

function getTrackerLabel(labels: Record<string, string>, tracker: string): string {
  const match = Object.entries(labels).find(([k]) => k === tracker)
  return match ? match[1] : tracker
}

/**
 * Presenter component displaying positions with associated tracker permissions and action triggers.
 */
export function PositionCardsGrid({
  positions,
  isLoading,
  trackerLabels,
  onOpenEdit,
  onDelete,
}: IPositionCardsGridProps) {
  const { t } = useLocale()

  return (
    <QueryState
      data={positions}
      isLoading={isLoading}
      loadingFallback={
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-48 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      }
      emptyFallback={
        <EmptyState
          icon={Briefcase}
          title={t("security:accessLogs.positions.empty.title")}
          description={t("security:accessLogs.positions.empty.description")}
          className="border border-dashed border-border rounded-xl"
        />
      }
    >
      {(items) => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
          {items.map((pos) => (
            <PageCard
              key={pos.id}
              className="hover:shadow-md transition-all duration-300 border border-border/80 flex flex-col justify-between p-6 rounded-xl space-y-4 hover:border-primary/45"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-base text-foreground leading-tight">
                      {pos.name}
                    </h3>
                    <Badge
                      variant="secondary"
                      className="rounded-full text-[9px] font-mono mt-1 font-bold"
                    >
                      {pos.code}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onOpenEdit(pos)}
                      className="size-8 rounded-full hover:bg-muted"
                      aria-label={t("security:accessLogs.positions.card.editAria", {
                        name: pos.name,
                      })}
                    >
                      <Edit2 className="size-3.5 text-muted-foreground hover:text-foreground" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(pos.id)}
                      className="size-8 rounded-full hover:bg-destructive/10 hover:text-destructive"
                      aria-label={t("security:accessLogs.positions.card.deleteAria", {
                        name: pos.name,
                      })}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
                {pos.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2 min-h-[32px]">
                    {pos.description}
                  </p>
                )}

                <div className="space-y-2 border-t border-border/40 pt-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                      {t("security:accessLogs.positions.card.allowedTasksLabel")}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {pos.allowedTaskTrackers.length === 0 ? (
                        <span className="text-[10px] text-muted-foreground italic">
                          {t("security:accessLogs.positions.card.unrestricted")}
                        </span>
                      ) : (
                        pos.allowedTaskTrackers.map((tracker: string) => (
                          <Badge
                            key={tracker}
                            variant="outline"
                            className="rounded-full text-[9px] px-2 py-0.5 border-border bg-background"
                          >
                            {getTrackerLabel(trackerLabels, tracker)}
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </PageCard>
          ))}
        </div>
      )}
    </QueryState>
  )
}
