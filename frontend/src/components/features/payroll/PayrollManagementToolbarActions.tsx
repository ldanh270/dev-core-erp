import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { Download } from "lucide-react"

interface IPayrollManagementToolbarActionsProps {
  onExport: () => void
  canExport: boolean
}

/**
 * Presenter component for PayrollManagement toolbar actions.
 */
export function PayrollManagementToolbarActions({
  onExport,
  canExport,
}: IPayrollManagementToolbarActionsProps) {
  const { t } = useLocale()

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onExport}
      disabled={!canExport}
      className="rounded-full gap-2 border-border cursor-pointer"
    >
      <Download className="size-4 text-muted-foreground" />
      {t("payroll:managementPayslips.management.exportCsv")}
    </Button>
  )
}
