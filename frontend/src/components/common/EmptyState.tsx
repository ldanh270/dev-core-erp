import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

import type { LucideIcon } from "lucide-react"
import { Inbox } from "lucide-react"

/** Props accepted by `EmptyState`. */
export interface IEmptyStateProps {
  /** Lucide icon component rendered inside the top icon box. Defaults to `Inbox`. */
  icon?: LucideIcon
  /** Main headline for the empty state (e.g. `"No records found"`). */
  title?: string
  /** Secondary explanatory text describing why the view is empty or what to do next. */
  description?: string
  /** Optional call-to-action button slot (e.g. `<Button className="rounded-full">+ Create</Button>`). */
  action?: ReactNode
  /** Backward-compatible alias for `title` when older callers pass `message`. */
  message?: string
  /** Additional container classes. */
  className?: string
  /** Compact mode with reduced padding and smaller icon for table cells, cards, or popovers. */
  compact?: boolean
}

/**
 * EmptyState — Standard empty state visual adhering to DevCore ERP Design Spec.
 * Replaces ad-hoc empty labels with an elegant icon container, headline, description,
 * and optional call-to-action button.
 */
export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  message,
  className,
  compact = false,
}: IEmptyStateProps) {
  const { t, locale } = useLocale()
  // Support backward compatibility with `message`
  const rawTitle = title || message
  const displayTitle = rawTitle ? translateUiLabel(rawTitle, locale) : t("states.emptyTitle")
  const rawDesc = title ? description : description || (message ? undefined : undefined)
  const displayDesc = rawDesc
    ? translateUiLabel(rawDesc, locale)
    : !title && !message
      ? t("states.emptyDescription")
      : undefined

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "py-4 px-3" : "py-10 px-4",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center bg-muted/50 border border-border/60 text-muted-foreground shadow-2xs",
          compact ? "size-10  rounded-item mb-2.5" : "size-14  rounded-card mb-4",
        )}
      >
        <Icon className={cn("text-muted-foreground/80", compact ? "size-5 " : "size-7 ")} />
      </div>

      <h3 className={cn("font-semibold text-foreground", compact ? "text-xs" : "text-sm")}>
        {displayTitle}
      </h3>

      {displayDesc && (
        <p
          className={cn(
            "text-muted-foreground max-w-sm mt-1 leading-relaxed",
            compact ? "text-[11px]" : "text-xs",
          )}
        >
          {displayDesc}
        </p>
      )}

      {action && <div className={cn(compact ? "mt-3" : "mt-4")}>{action}</div>}
    </div>
  )
}
