import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { addDays, format } from "date-fns"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"

interface IGanttHeaderDateNavProps {
  timelineStart: Date
  timelineDaysLength: number
  resetTimelineToProjectStart: () => void
  shiftTimeline: (days: number) => void
}

/** Navigation header allowing date shifting, month jumps, and today reset. */
export function GanttHeaderDateNav({
  timelineStart,
  timelineDaysLength,
  resetTimelineToProjectStart,
  shiftTimeline,
}: IGanttHeaderDateNavProps) {
  const { t } = useLocale()

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/10 pb-3">
      <div className="flex items-center gap-3">
        <Calendar className="size-5 text-primary" />
        <div>
          <h4 className="text-sm font-semibold text-foreground">
            {t("project:ganttIssues.gantt.header.title")}
          </h4>
          <p className="text-xs text-muted-foreground">
            {t("project:ganttIssues.gantt.header.range", {
              start: format(timelineStart, "dd/MM/yyyy"),
              end: format(addDays(timelineStart, timelineDaysLength - 1), "dd/MM/yyyy"),
            })}
          </p>
        </div>
      </div>

      {/* Top View Controls */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={resetTimelineToProjectStart}
          className="rounded-full text-xs cursor-pointer"
        >
          {t("project:ganttIssues.gantt.header.resetToProjectStart")}
        </Button>
        <div className="flex items-center bg-secondary rounded-full p-0.5 border border-border/40">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full cursor-pointer"
            onClick={() => {
              shiftTimeline(-7)
            }}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-xs font-semibold px-2">
            {t("project:ganttIssues.gantt.header.shift")}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full cursor-pointer"
            onClick={() => {
              shiftTimeline(7)
            }}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
