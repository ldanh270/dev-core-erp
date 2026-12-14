import type { ICapacityBoardProjectSnapshot } from "@/types/capacity-copilot.types"

import type { ReactNode } from "react"

import { Inbox } from "lucide-react"

import { CapacityBoardForecastRow } from "./CapacityBoardForecastRow"

/** Props for a single shortage or surplus column on the weekly capacity board. */
export interface ICapacityBoardProjectColumnProps {
  title: string
  count: number
  icon: ReactNode
  titleClassName: string
  items: ICapacityBoardProjectSnapshot[]
  emptyMessage: string
}

/**
 * Presentational scrollable column listing project capacity snapshots or an empty placeholder.
 *
 * @param props - Column header metadata, project items, and empty state message.
 */
export function CapacityBoardProjectColumn({
  title,
  count,
  icon,
  titleClassName,
  items,
  emptyMessage,
}: ICapacityBoardProjectColumnProps) {
  return (
    <div className="rounded-xl border border-border bg-muted/20 p-5 flex flex-col min-w-0 h-full overflow-hidden">
      <div
        className={`mb-4 flex items-center gap-2 font-semibold text-sm shrink-0 ${titleClassName}`}
      >
        {icon}
        <span>
          {title} ({count})
        </span>
      </div>
      <div className="space-y-3 flex-1 min-w-0 overflow-y-auto pr-1">
        {items.length === 0 ? (
          <div className="h-full min-h-[200px] flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-card/60 p-8 text-center">
            <div className="rounded-full bg-secondary p-2.5 mb-2 text-muted-foreground">
              <Inbox className="size-5" />
            </div>
            <p className="text-xs text-muted-foreground">{emptyMessage}</p>
          </div>
        ) : (
          items.map((item) => <CapacityBoardForecastRow key={item.projectId} item={item} />)
        )}
      </div>
    </div>
  )
}
