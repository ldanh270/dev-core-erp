import { EmptyState, PageCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useProjectCapacityBoard } from "@/hooks/project/use-project-capacity-board"
import { formatDateTime } from "@/utils/formatters"

import {
  AlertTriangle,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  Inbox,
  RefreshCw,
} from "lucide-react"

import { CapacityBoardProjectColumn } from "./CapacityBoardProjectColumn"

/**
 * Renders the weekly capacity forecast board comparing shortage and surplus projects.
 * UI only; week navigation, querying, and categorization live in `useProjectCapacityBoard`.
 */
export function ProjectCapacityBoard() {
  const {
    canForecast,
    weekRangeLabel,
    generatedAt,
    isLoading,
    isFetching,
    forecastItems,
    shortageItems,
    surplusItems,
    failedItems,
    handlePreviousWeek,
    handleNextWeek,
    handleRefetch,
  } = useProjectCapacityBoard()

  if (!canForecast) return null

  return (
    <PageCard className="p-6 flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between shrink-0">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-primary/10 p-2 text-primary">
            <BrainCircuit className="size-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-foreground">Project Capacity Board</h3>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Cronjob chạy ngầm mỗi tuần để refresh dự báo. Màn hình tải kết quả forecast mới nhất
              để Admin/PM thấy project thiếu hoặc dư capacity.
            </p>
            {generatedAt && (
              <p className="mt-1 text-xs text-muted-foreground">
                Cập nhật gần nhất: {formatDateTime(generatedAt)}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="rounded-full font-semibold"
            onClick={handlePreviousWeek}
          >
            Tuần trước
          </Button>
          <div className="flex h-10 items-center rounded-full border border-border bg-background px-4 text-sm font-semibold text-foreground shadow-xs">
            <CalendarDays className="mr-2 inline size-4 text-muted-foreground" />
            {weekRangeLabel}
          </div>
          <Button
            type="button"
            variant="outline"
            className="rounded-full font-semibold"
            onClick={handleNextWeek}
          >
            Tuần sau
          </Button>
          <Button
            type="button"
            className="rounded-full font-semibold"
            disabled={isFetching}
            onClick={handleRefetch}
          >
            <RefreshCw className="mr-2 size-4" />
            Tải lại kết quả
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2 flex-1 min-h-0">
          <Skeleton className="h-full min-h-[240px] rounded-xl" />
          <Skeleton className="h-full min-h-[240px] rounded-xl" />
        </div>
      ) : forecastItems.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="Chưa có dữ liệu dự báo"
          description="Chưa có project nào nhập cam kết tuần/milestone (Deal target %) nên chưa thể forecast."
          className="mt-5 flex-1 min-h-[240px]"
        />
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-2 flex-1 min-h-0">
          <CapacityBoardProjectColumn
            title="Project thiếu capacity"
            count={shortageItems.length}
            icon={<AlertTriangle className="size-4 shrink-0" />}
            titleClassName="text-destructive"
            items={shortageItems}
            emptyMessage="Không có project thiếu capacity trong tuần này."
          />

          <CapacityBoardProjectColumn
            title="Project đủ hoặc dư capacity"
            count={surplusItems.length}
            icon={<CheckCircle2 className="size-4 shrink-0" />}
            titleClassName="text-primary"
            items={surplusItems}
            emptyMessage="Chưa có project dư capacity để điều phối."
          />
        </div>
      )}

      {failedItems.length > 0 && (
        <div className="mt-3 shrink-0 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
          {failedItems.length} project chưa forecast được do thiếu dữ liệu hoặc lỗi API.
        </div>
      )}
    </PageCard>
  )
}
