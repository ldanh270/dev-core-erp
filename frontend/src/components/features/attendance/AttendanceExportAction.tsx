import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { Download } from "lucide-react"

interface IAttendanceExportActionProps {
  onExport: () => void
}

/**
 * Presenter button for triggering attendance records CSV export.
 * Adheres to The Pill Rule with rounded-full styling.
 */
export function AttendanceExportAction({ onExport }: IAttendanceExportActionProps) {
  const { t } = useLocale()

  return (
    <Button
      variant="outline"
      size="default"
      className="gap-2 rounded-full shadow-xs font-semibold cursor-pointer"
      onClick={onExport}
    >
      <Download className="size-4" /> {t("attendance:recordsSummary.exportAction.exportCsv")}
    </Button>
  )
}
