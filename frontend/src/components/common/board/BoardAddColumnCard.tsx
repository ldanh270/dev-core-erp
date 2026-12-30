import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import type { ButtonHTMLAttributes } from "react"

import { Plus } from "lucide-react"

/** Props accepted by `BoardAddColumnCard`. */
export interface IBoardAddColumnCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Custom button label; falls back to the localized add-status-column copy. */
  label?: string
}

/**
 * Renders the dashed trailing card button used to append a new status column to a Kanban board.
 *
 * @param props - Optional button label and native HTML button attributes (`IBoardAddColumnCardProps`).
 */
export function BoardAddColumnCard({ label, className, ...props }: IBoardAddColumnCardProps) {
  const { t } = useLocale()
  const resolvedLabel = label ?? t("board.addStatusColumn")

  return (
    <button
      type="button"
      className={cn(
        "flex min-h-35 w-70 shrink-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl",
        "border-2 border-dashed border-border/70 bg-transparent text-muted-foreground",
        "transition-all duration-200 hover:border-primary/60 hover:bg-muted/30 hover:text-foreground",
        className,
      )}
      {...props}
    >
      <div className="flex size-8  items-center justify-center rounded-full bg-muted transition-transform group-hover:scale-105">
        <Plus className="size-4 " />
      </div>
      <span className="text-sm font-semibold">{resolvedLabel}</span>
    </button>
  )
}
