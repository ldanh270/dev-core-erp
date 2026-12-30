import { AppDrawer } from "@/components/common/AppDrawer"
import { PayslipDetailContent } from "@/components/features/payroll/PayslipDetailContent"
import { Button } from "@/components/ui/button"
import { usePayslipDetailPage } from "@/hooks/payroll/use-payslip-detail-page"
import type { IPayslip } from "@/types/payroll.types"

/** Props contract for `PayslipDetailPage`. */
interface IPayslipDetailPageProps {
  isOpen?: boolean
  payslip: IPayslip | null
  onClose: () => void
}

/**
 * Renders the standalone right-side detail drawer wrapping `PayslipDetailContent` for non-table views.
 * UI only; localized period copy resolution lives in `usePayslipDetailPage`.
 *
 * @param props - Drawer visibility, active payslip record, and close handler (`IPayslipDetailPageProps`).
 */
export function PayslipDetailPage({ isOpen = true, payslip, onClose }: IPayslipDetailPageProps) {
  const { t, periodDescription } = usePayslipDetailPage(payslip)

  return (
    <AppDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={t("payroll:managementPayslips.payslipDetail.title")}
      description={periodDescription}
      widthClassName="w-full sm:max-w-4xl"
      contentClassName="p-modal-body"
      footerActions={
        <Button type="button" variant="outline" onClick={onClose}>
          {t("common:actions.close")}
        </Button>
      }
    >
      <PayslipDetailContent payslip={payslip} />
    </AppDrawer>
  )
}
