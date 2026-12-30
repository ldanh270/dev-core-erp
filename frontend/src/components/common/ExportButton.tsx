import { Button, type IButtonProps } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DEFAULT_EXPORT_FORMATS, useExportButton } from "@/hooks/common/use-export-button"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import { EXPORT_FORMAT, type ExportFormat } from "@/utils/export"

import { ChevronDown, FileDown, FileSpreadsheet, Loader2 } from "lucide-react"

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
 * Renders the standardized pill split-button (`Export Excel | ▾`) for `.xlsx` and `.csv` exports.
 * UI only; async pending protection and format label resolution live in `useExportButton`.
 *
 * @param props - Export callback, format options, and visual button overrides (`IExportButtonProps`).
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
  const {
    isBusy,
    isDisabled,
    primaryLabel,
    showSplitMenu,
    handlePrimaryExport,
    handleSelectFormat,
  } = useExportButton({
    onExport,
    defaultFormat,
    formats,
    label,
    disabled,
    isLoading,
  })

  if (!showSplitMenu) {
    return (
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handlePrimaryExport}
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
        onClick={handlePrimaryExport}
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
                  handleSelectFormat(formatOption)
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
