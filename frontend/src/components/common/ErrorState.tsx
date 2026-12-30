import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"
import { cn } from "@/lib/utils"
import { extractErrorMessage } from "@/utils/error-helper"

import type { LucideIcon } from "lucide-react"
import { AlertTriangle, RefreshCw } from "lucide-react"

/** Props for the standardized inline error state component. */
export interface IErrorStateProps {
  /** Optional Lucide icon override; defaults to `AlertTriangle`. */
  icon?: LucideIcon
  /** Headline shown above the error details. */
  title?: string
  /** Explicit human-readable message; falls back to extracting `error` when omitted. */
  description?: string
  /** Optional caught error object used to derive a fallback description. */
  error?: unknown
  /** Optional retry callback that renders a localized retry action button. */
  onRetry?: () => void
  /** Custom label for the retry button. */
  retryLabel?: string
  /** Compact mode with reduced spacing for nested cards or panels. */
  compact?: boolean
  /** Additional container utility classes. */
  className?: string
}

/**
 * Standardized error state primitive matching `EmptyState` visual hierarchy,
 * with optional retry button and safe error-message extraction.
 *
 * @param props - Error metadata, retry callback, and layout overrides.
 */
export function ErrorState({
  icon: Icon = AlertTriangle,
  title,
  description,
  error,
  onRetry,
  retryLabel,
  compact = false,
  className,
}: IErrorStateProps) {
  const { t, locale } = useLocale()
  const displayTitle = title ? translateUiLabel(title, locale) : t("states.errorTitle")
  const displayRetryLabel = retryLabel ? translateUiLabel(retryLabel, locale) : t("actions.retry")
  const displayDescription = description
    ? translateUiLabel(description, locale)
    : error
      ? translateUiLabel(extractErrorMessage(error), locale)
      : t("states.errorDescription")

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "py-4 px-3" : "py-10 px-4",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center bg-destructive/10 border border-destructive/20 text-destructive shadow-2xs",
          compact ? "size-10  rounded-item mb-2.5" : "size-14  rounded-card mb-4",
        )}
      >
        <Icon className={cn(compact ? "size-5 " : "size-7 ")} />
      </div>

      <h3 className={cn("font-semibold text-foreground", compact ? "text-xs" : "text-sm")}>
        {displayTitle}
      </h3>

      {displayDescription && (
        <p
          className={cn(
            "text-muted-foreground max-w-sm mt-1 leading-relaxed",
            compact ? "text-[11px]" : "text-xs",
          )}
        >
          {displayDescription}
        </p>
      )}

      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size={compact ? "sm" : "default"}
          onClick={onRetry}
          className={cn("rounded-full gap-1.5", compact ? "mt-3 h-8 text-xs" : "mt-4")}
        >
          <RefreshCw className="size-3.5" />
          {displayRetryLabel}
        </Button>
      )}
    </div>
  )
}
