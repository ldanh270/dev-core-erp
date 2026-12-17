import { Skeleton } from "@/components/ui/skeleton"
import { useLocale } from "@/hooks/use-locale"

import { Loader2 } from "lucide-react"

const SKELETON_ITEMS = [1, 2, 3] as const

/**
 * Displays the loading skeleton while AI assignee recommendations are being computed.
 */
export function TaskAssigneeAiLoading() {
  const { t } = useLocale()

  return (
    <div className="space-y-4 py-4">
      <div className="flex flex-col items-center justify-center py-6 space-y-3">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
        <span className="text-sm font-medium text-muted-foreground animate-pulse">
          {t("project:tasksKanban.aiAssignee.loading")}
        </span>
      </div>
      {SKELETON_ITEMS.map((item) => (
        <div key={item} className="p-4 border border-border/50 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <Skeleton className="h-8 w-12 rounded-lg" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ))}
    </div>
  )
}
