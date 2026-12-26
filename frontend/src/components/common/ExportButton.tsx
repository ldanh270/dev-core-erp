import { Button, type IButtonProps } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import { EXPORT_FORMAT, type ExportFormat } from "@/utils/export"

import { useCallback, useState } from "react"

import { ChevronDown, FileDown, FileSpreadsheet, Loader2 } from "lucide-react"

const DEFAULT_EXPORT_FORMATS: readonly ExportFormat[] = [EXPORT_FORMAT.XLSX, EXPORT_FORMAT.CSV]

/** Props accepted by the shared `ExportButton` split-button primitive. */
export interface IExportButtonProps {
  /** Required callback receiving the selected `ExportFormat` (`"xlsx"` on primary click, or dropdown option). */
  onExport: (format: ExportFormat) => void | Promise<void>
  /** Primary click format. Defaults to `"xlsx"` (`Export Excel`) across the entire app. */
  defaultFormat?: ExportFormat
  /** Formats exposed in the split dropdown menu. Defaults to `["xlsx", "csv"]`. */
  formats?: readonly ExportFormat[]
  /** Optional custom button label overriding the default primary format label. */
  label?: string
  disabled?: boolean
  /** Optional controlled loading state combined with internal async execution guard. */
  isLoading?: boolean
  size?: IButtonProps["size"]
  variant?: IButtonProps["variant"]
  className?: string
}

/**
 * Single Source of Truth interactive export button across the entire app.
 * Renders a unified pill split-button (`Export Excel | ▾`) where the main click immediately
 * exports `.xlsx` and the chevron dropdown offers `.xlsx` and `.csv`, enforcing a required
 * `onExport(format)` contract, canonical `h-control` height, `rounded-control` radius,
 * and automatic async loading / double-click protection.
 */
export function ExportButton({
  onExport,
  defaultFormat = EXPORT_FORMAT.XLSX,
  formats = DEFAULT_EXPORT_FORMATS,
  label,
  disabled = false,
  isLoading = false,
  size = "default",
  variant = "outline",
  className,
}: IExportButtonProps) {
  const { t } = useLocale()
  const [isPending, setIsPending] = useState(false)

  const runExport = useCallback(
    async (format: ExportFormat) => {
      if (isPending || isLoading || disabled) return
      try {
        setIsPending(true)
        await onExport(format)
      } finally {
        setIsPending(false)
      }
    },
    [disabled, isLoading, isPending, onExport],
  )

  const isBusy = isLoading || isPending
  const isDisabled = disabled || isBusy
  const primaryLabel =
    label ??
    (defaultFormat === EXPORT_FORMAT.XLSX ? t("actions.exportExcel") : t("actions.exportCsv"))
  const showSplitMenu = formats.length > 1

  if (!showSplitMenu) {
    return (
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={() => {
          void runExport(defaultFormat)
        }}
        disabled={disabled}
        isLoading={isBusy}
        className={cn("shadow-xs", className)}
      >
        {!isBusy && <FileDown className="size-4" aria-hidden="true" />}
        <span>{isBusy ? t("actions.exporting") : primaryLabel}</span>
      </Button>
    )
  }

  return (
    <div
      data-slot="export-split-button"
      className={cn(
        "inline-flex h-control shrink-0 items-stretch overflow-hidden rounded-control border border-border bg-background text-sm font-semibold text-foreground shadow-xs transition-all duration-200 dark:bg-transparent",
        isDisabled && "opacity-50",
        className,
      )}
    >
      <button
        type="button"
        disabled={isDisabled}
        aria-busy={isBusy || undefined}
        onClick={() => {
          void runExport(defaultFormat)
        }}
        className="inline-flex h-full items-center gap-2 pl-4 pr-3 leading-none whitespace-nowrap transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset disabled:cursor-not-allowed disabled:hover:bg-transparent dark:hover:bg-input/30"
      >
        {isBusy ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <FileDown className="size-4" aria-hidden="true" />
        )}
        <span>{isBusy ? t("actions.exporting") : primaryLabel}</span>
      </button>

      <span aria-hidden="true" className="my-2 w-px shrink-0 bg-border" />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={isDisabled}
            aria-label={t("actions.exportFormatMenuAria")}
            className="inline-flex h-full items-center justify-center pl-2 pr-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset aria-expanded:bg-muted aria-expanded:text-foreground disabled:cursor-not-allowed disabled:hover:bg-transparent dark:hover:bg-input/30"
          >
            <ChevronDown className="size-3.5" aria-hidden="true" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 rounded-popover">
          {formats.map((formatOption) => {
            const isXlsx = formatOption === EXPORT_FORMAT.XLSX
            return (
              <DropdownMenuItem
                key={formatOption}
                onClick={() => {
                  void runExport(formatOption)
                }}
                className="cursor-pointer gap-2 text-sm font-medium"
              >
                {isXlsx ? (
                  <FileSpreadsheet
                    className="size-4 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <FileDown className="size-4 text-muted-foreground" aria-hidden="true" />
                )}
                <span>
                  {isXlsx ? t("actions.exportExcelOption") : t("actions.exportCsvOption")}
                </span>
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
