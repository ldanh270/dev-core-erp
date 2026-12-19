import { PayrollCycleForm } from "@/components/features/payroll/PayrollCycleForm"
import { PayrollCycleSkeleton } from "@/components/features/payroll/PayrollCycleSkeleton"
import { usePayrollSettings } from "@/hooks/payroll/use-payroll-settings"
import { useLocale } from "@/hooks/use-locale"

/**
 * PayrollCycle page component
 * Thin declarative shell orchestrating payroll cycle settings
 */
export default function PayrollCycle() {
  useLocale()
  const { data: settings, isLoading: isSettingsLoading } = usePayrollSettings()

  return isSettingsLoading || !settings ? (
    <PayrollCycleSkeleton />
  ) : (
    <PayrollCycleForm settings={settings} />
  )
}
