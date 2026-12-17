import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { FileDown } from "lucide-react"

export interface IEmployeeExportButtonProps {
  onExport?: () => void
  disabled?: boolean
}

/**
 * Presentational export button for triggering employee Excel export workflows.
 */
export function EmployeeExportButton({ onExport, disabled }: IEmployeeExportButtonProps) {
  const { t } = useLocale()

  return (
    <Button
      type="button"
      variant="outline"
      className="rounded-full gap-2 cursor-pointer"
      onClick={onExport}
      disabled={disabled}
    >
      <FileDown className="size-4" />
      {t("employees:directoryWizard.list.exportExcel")}
    </Button>
  )
}
