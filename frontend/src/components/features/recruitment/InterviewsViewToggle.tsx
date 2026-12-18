import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useLocale } from "@/hooks/use-locale"

import { LayoutGrid, List } from "lucide-react"

export interface IInterviewsViewToggleProps {
  viewMode: "table" | "cards"
  onViewModeChange: (mode: "table" | "cards") => void
}

/**
 * Pure UI presenter rendering a toggle button group between table and card view modes.
 */
export function InterviewsViewToggle({ viewMode, onViewModeChange }: IInterviewsViewToggleProps) {
  const { t } = useLocale()

  return (
    <div className="flex items-center gap-1 border border-border rounded-full p-0.5 bg-muted/20">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={viewMode === "table" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => {
              onViewModeChange("table")
            }}
            className="h-7 px-3 rounded-full text-xs gap-1.5"
          >
            <List className="h-3.5 w-3.5" />
            {t("recruitment:interviewsOffers.interviewsPage.viewToggle.table")}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {t("recruitment:interviewsOffers.interviewsPage.viewToggle.tableTooltip")}
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={viewMode === "cards" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => {
              onViewModeChange("cards")
            }}
            className="h-7 px-3 rounded-full text-xs gap-1.5"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            {t("recruitment:interviewsOffers.interviewsPage.viewToggle.cards")}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {t("recruitment:interviewsOffers.interviewsPage.viewToggle.cardsTooltip")}
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
