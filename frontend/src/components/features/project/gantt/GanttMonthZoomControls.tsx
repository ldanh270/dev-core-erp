import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useLocale } from "@/hooks/use-locale"

import { Check, ChevronLeft, ChevronRight, RotateCcw, Save, ZoomIn, ZoomOut } from "lucide-react"

interface IGanttMonthZoomControlsProps {
  monthsInput: string
  setMonthsInput: (val: string) => void
  monthInput: number
  setMonthInput: (val: number) => void
  yearInput: number
  setYearInput: (val: number) => void
  availableYears: number[]
  handleApplyFilters: () => void
  handleClearFilters: () => void
  handleOpenSaveDialog: () => void
  handleZoomIn: () => void
  handleZoomOut: () => void
  shiftTimelineByMonth: (months: number) => void
  getMonthOffsetLabel: (months: number) => string
}

/** Zoom and timeline granularity controls for the Gantt view. */
export function GanttMonthZoomControls({
  monthsInput,
  setMonthsInput,
  monthInput,
  setMonthInput,
  yearInput,
  setYearInput,
  availableYears,
  handleApplyFilters,
  handleClearFilters,
  handleOpenSaveDialog,
  handleZoomIn,
  handleZoomOut,
  shiftTimelineByMonth,
  getMonthOffsetLabel,
}: IGanttMonthZoomControlsProps) {
  const { t } = useLocale()

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs pt-1 border-t border-border/5">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          value={monthsInput}
          onChange={(e) => {
            setMonthsInput(e.target.value)
          }}
          className="w-12 h-8 rounded-full border border-border/40 px-2 text-center text-xs font-semibold focus:outline-none focus:border-primary bg-background"
          min="1"
          max="12"
        />
        <span className="text-muted-foreground font-medium">
          {t("project:ganttIssues.gantt.zoom.monthsFrom")}
        </span>
        <Select
          value={String(monthInput)}
          onValueChange={(val) => {
            setMonthInput(parseInt(val))
          }}
        >
          <SelectTrigger className="h-8 rounded-full border border-border/40 px-3 text-xs font-semibold bg-background min-w-30">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="0">{t("project:ganttIssues.months.m0")}</SelectItem>
            <SelectItem value="1">{t("project:ganttIssues.months.m1")}</SelectItem>
            <SelectItem value="2">{t("project:ganttIssues.months.m2")}</SelectItem>
            <SelectItem value="3">{t("project:ganttIssues.months.m3")}</SelectItem>
            <SelectItem value="4">{t("project:ganttIssues.months.m4")}</SelectItem>
            <SelectItem value="5">{t("project:ganttIssues.months.m5")}</SelectItem>
            <SelectItem value="6">{t("project:ganttIssues.months.m6")}</SelectItem>
            <SelectItem value="7">{t("project:ganttIssues.months.m7")}</SelectItem>
            <SelectItem value="8">{t("project:ganttIssues.months.m8")}</SelectItem>
            <SelectItem value="9">{t("project:ganttIssues.months.m9")}</SelectItem>
            <SelectItem value="10">{t("project:ganttIssues.months.m10")}</SelectItem>
            <SelectItem value="11">{t("project:ganttIssues.months.m11")}</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={String(yearInput)}
          onValueChange={(val) => {
            setYearInput(parseInt(val))
          }}
        >
          <SelectTrigger className="h-8 rounded-full border border-border/40 px-3 text-xs font-semibold bg-background min-w-22.5">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {availableYears.map((yr: number) => (
              <SelectItem key={yr} value={String(yr)}>
                {yr}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          onClick={handleApplyFilters}
          className="h-8 px-3 rounded-full text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/95 flex items-center gap-1.5 cursor-pointer"
        >
          <Check className="size-3.5" />
          {t("project:ganttIssues.common.apply")}
        </Button>
        <Button
          variant="outline"
          onClick={handleClearFilters}
          className="h-8 px-3 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="size-3.5" />
          {t("project:ganttIssues.common.clear")}
        </Button>
        <Button
          variant="ghost"
          onClick={handleOpenSaveDialog}
          className="h-8 px-3 rounded-full text-xs font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1.5 border border-dashed border-border/40 cursor-pointer"
        >
          <Save className="size-3.5" />
          {t("project:ganttIssues.gantt.zoom.saveCustomQuery")}
        </Button>
      </div>

      {/* Right Zoom and Quick Navigate Links */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
        <div className="flex items-center gap-2 border-r border-border/40 pr-4">
          <button
            onClick={handleZoomIn}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={t("project:ganttIssues.gantt.zoom.zoomInTitle")}
          >
            <ZoomIn className="size-3.5" />
            <span>{t("project:ganttIssues.gantt.zoom.zoomIn")}</span>
          </button>
          <span className="text-muted-foreground/30">|</span>
          <button
            onClick={handleZoomOut}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={t("project:ganttIssues.gantt.zoom.zoomOutTitle")}
          >
            <ZoomOut className="size-3.5" />
            <span>{t("project:ganttIssues.gantt.zoom.zoomOut")}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              shiftTimelineByMonth(-1)
            }}
            className="text-primary hover:underline font-medium flex items-center gap-0.5 cursor-pointer"
          >
            <ChevronLeft className="size-3.5" />
            {getMonthOffsetLabel(-1)}
          </button>
          <span className="text-muted-foreground/30">|</span>
          <button
            onClick={() => {
              shiftTimelineByMonth(1)
            }}
            className="text-primary hover:underline font-medium flex items-center gap-0.5 cursor-pointer"
          >
            {getMonthOffsetLabel(1)}
            <ChevronRight className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
