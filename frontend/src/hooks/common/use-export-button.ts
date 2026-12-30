import { useLocale } from "@/hooks/use-locale"
import { EXPORT_FORMAT, type ExportFormat } from "@/utils/export"

import { useCallback, useState } from "react"

/** Default format choices exposed by `ExportButton` when callers omit `formats`. */
export const DEFAULT_EXPORT_FORMATS: readonly ExportFormat[] = [
  EXPORT_FORMAT.XLSX,
  EXPORT_FORMAT.CSV,
]

/** Options accepted by `useExportButton`. */
export interface IUseExportButtonOptions {
  /** Async or sync callback triggered with the chosen export format. */
  onExport: (format: ExportFormat) => void | Promise<void>
  /** Format dispatched when clicking the primary split-button half. Defaults to `"xlsx"`. */
  defaultFormat?: ExportFormat
  /** Available export format options; more than one renders the split dropdown menu. */
  formats?: readonly ExportFormat[]
  /** Optional custom button label overriding the localized format default. */
  label?: string
  /** Disables both the primary action and dropdown trigger. */
  disabled?: boolean
  /** External controlled loading flag merged with internal pending protection. */
  isLoading?: boolean
}

/**
 * Manages async export execution, double-click prevention, and localized label derivation
 * for `ExportButton`.
 *
 * @param options - Export callback, format options, and controlled disabled/loading flags.
 * @returns Derived busy/disabled flags, localized primary label, and format trigger handlers.
 */
export function useExportButton({
  onExport,
  defaultFormat = EXPORT_FORMAT.XLSX,
  formats = DEFAULT_EXPORT_FORMATS,
  label,
  disabled = false,
  isLoading = false,
}: IUseExportButtonOptions) {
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

  const handlePrimaryExport = useCallback(() => {
    void runExport(defaultFormat)
  }, [defaultFormat, runExport])

  const handleSelectFormat = useCallback(
    (format: ExportFormat) => {
      void runExport(format)
    },
    [runExport],
  )

  const isBusy = isLoading || isPending
  const isDisabled = disabled || isBusy
  const primaryLabel =
    label ??
    (defaultFormat === EXPORT_FORMAT.XLSX ? t("actions.exportExcel") : t("actions.exportCsv"))
  const showSplitMenu = formats.length > 1

  return {
    isBusy,
    isDisabled,
    primaryLabel,
    showSplitMenu,
    handlePrimaryExport,
    handleSelectFormat,
  }
}
