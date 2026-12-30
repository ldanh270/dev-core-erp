import { PageCard } from "@/components/common/PageCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

import { ArrowRight } from "lucide-react"

/** Badge descriptor with semantic color variant rendered on `EntityCard`. */
export interface IEntityCardBadge {
  label: string
  variant?: "default" | "secondary" | "outline" | "success" | "info" | "warning" | "danger"
}

/** Props accepted by `EntityCard`. */
export interface IEntityCardProps {
  icon?: ReactNode
  code?: string
  status?: ReactNode
  title: string
  badges?: (string | IEntityCardBadge | false | null | undefined)[]
  description?: string | null
  meta?:
    | {
        label: string
        value: string | number
      }
    | ReactNode
  actions?: ReactNode
  onDetail?: () => void
  detailLabel?: string
  onClick?: () => void
  className?: string
}

/**
 * Maps a plain string or typed badge descriptor into a styled pill `Badge`.
 *
 * @param badge - Badge label or semantic variant descriptor.
 * @param idx - Stable list index key within the card badge row.
 */
function renderBadge(badge: string | IEntityCardBadge, idx: number) {
  if (typeof badge === "string") {
    return (
      <Badge key={idx} variant="outline" className="rounded-full text-xs font-semibold px-2 py-0.5">
        {badge}
      </Badge>
    )
  }

  const { label, variant = "outline" } = badge
  let variantClass = ""
  if (variant === "success") {
    variantClass = "border-emerald-500/30 text-emerald-600 bg-emerald-500/10 dark:text-emerald-400"
  } else if (variant === "info") {
    variantClass = "border-sky-500/30 text-sky-600 bg-sky-500/10 dark:text-sky-400"
  } else if (variant === "warning") {
    variantClass = "border-amber-500/30 text-amber-600 bg-amber-500/10 dark:text-amber-400"
  } else if (variant === "danger") {
    variantClass = "border-rose-500/30 text-rose-600 bg-rose-500/10 dark:text-rose-400"
  }

  return (
    <Badge
      key={idx}
      variant={
        variant === "success" || variant === "info" || variant === "warning" || variant === "danger"
          ? "outline"
          : variant
      }
      className={cn("rounded-full text-xs font-semibold px-2 py-0.5", variantClass)}
    >
      {label}
    </Badge>
  )
}

/**
 * EntityCard — Universal card primitive for all ERP entity grids (Roles, Projects, Departments, Branches, etc.).
 * Guarantees standard padding, typography, hover transitions, and responsive content bounds.
 */
export function EntityCard({
  icon,
  code,
  status,
  title,
  badges = [],
  description,
  meta,
  actions,
  onDetail,
  detailLabel,
  onClick,
  className,
}: IEntityCardProps) {
  const { t } = useLocale()
  const resolvedDetailLabel = detailLabel ?? t("actions.viewDetail")
  const activeBadges = badges.filter((b): b is string | IEntityCardBadge => Boolean(b))

  return (
    <PageCard
      className={cn(
        "flex flex-col h-full hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 border border-border/85 p-0 hover:border-primary/50 group",
        onClick && "cursor-pointer",
        className,
      )}
      onClick={onClick}
    >
      <div className="p-card flex-1 flex flex-col justify-between space-y-4">
        <div>
          {/* Header row: Icon & (Code / Status) */}
          {(icon || code || status) && (
            <div className="flex items-center justify-between mb-3 gap-2">
              {icon ? (
                <div className="p-2.5 rounded-item bg-primary/10 text-primary shrink-0 flex items-center justify-center">
                  {icon}
                </div>
              ) : (
                <div />
              )}
              <div className="flex items-center gap-1.5 shrink-0">
                {code && (
                  <span className="font-mono text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">
                    {code}
                  </span>
                )}
                {status}
              </div>
            </div>
          )}

          {/* Title & Badges */}
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3
              className={cn(
                TYPOGRAPHY.CELL_PRIMARY,
                "font-bold text-base text-foreground group-hover:text-primary transition-colors line-clamp-1",
              )}
              title={title}
            >
              {title}
            </h3>
            {activeBadges.length > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                {activeBadges.map((b, idx) => renderBadge(b, idx))}
              </div>
            )}
          </div>

          {/* Description */}
          <p className={cn(TYPOGRAPHY.CELL_SECONDARY, "line-clamp-2 mt-1")}>
            {description || t("entityCard.noDescription")}
          </p>
        </div>

        {/* Footer: Meta info & Actions */}
        {(meta || actions || onDetail) && (
          <div className="border-t border-border/60 pt-3 flex items-center justify-between gap-2">
            {/* Meta left */}
            <div className="flex items-center min-w-0">
              {meta &&
                (typeof meta === "object" && "label" in meta && "value" in meta ? (
                  <div className="flex flex-col shrink-0">
                    <span
                      className={cn(
                        TYPOGRAPHY.TABLE_HEADER,
                        "text-[10px] uppercase font-bold tracking-wider whitespace-nowrap",
                      )}
                    >
                      {meta.label}
                    </span>
                    <span className="text-lg/tight font-extrabold text-foreground ">
                      {meta.value}
                    </span>
                  </div>
                ) : (
                  meta
                ))}
            </div>

            {/* Actions right */}
            <div className="flex items-center gap-1.5 shrink-0">
              {actions}
              {onDetail && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 h-8 px-2.5 rounded-full text-xs text-primary hover:text-primary hover:bg-primary/5 cursor-pointer font-semibold"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDetail()
                  }}
                >
                  {resolvedDetailLabel}
                  <ArrowRight size={13} />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </PageCard>
  )
}
