import { DataTablePage } from "@/components/common"
import { GeneratePayrollModal } from "@/components/features/payroll/GeneratePayrollModal"
import { PayrollDetailSheet } from "@/components/features/payroll/PayrollDetailSheet"
import { PayrollManagementToolbarActions } from "@/components/features/payroll/PayrollManagementToolbarActions"
import { usePayrollManagementColumns } from "@/components/features/payroll/use-payroll-management-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { usePayrollManagement } from "@/hooks/payroll/use-payroll-management"
import { useLocale } from "@/hooks/use-locale"
import type { IPayroll } from "@/types/payroll.types"

import { Inbox } from "lucide-react"

/**
 * PayrollManagement — Enterprise payroll cycles management page.
 * Thin declarative composition shell powered by DataTablePage, usePayrollManagement, and usePayrollManagementColumns.
 */
export default function PayrollManagement() {
  const { t } = useLocale()
  const {
    payrolls,
    rawPayrolls,
    isLoading,
    searchTerm,
    paginationConfig,
    selectedPayrollId,
    setSelectedPayrollId,
    handleCloseDetail,
    handleExport,
    handleApprove,
    handleReject,
    handleSearch,
  } = usePayrollManagement()

  const columns = usePayrollManagementColumns({
    onSelectPayroll: setSelectedPayrollId,
    onApprove: handleApprove,
    onReject: handleReject,
  })

  return (
    <>
      <DataTablePage<IPayroll>
        title={t("payroll:managementPayslips.management.title")}
        description={t("payroll:managementPayslips.management.description")}
        density="compact"
        primaryAction={<GeneratePayrollModal />}
        toolbarActions={
          <PayrollManagementToolbarActions
            onExport={handleExport}
            canExport={Boolean(rawPayrolls && rawPayrolls.length > 0)}
          />
        }
        search={{
          placeholder: t("payroll:managementPayslips.management.searchPlaceholder"),
          value: searchTerm,
          debounceMs: SYSTEM_CONFIG.SEARCH.DEBOUNCE_MS,
          onSearch: handleSearch,
        }}
        columns={columns}
        data={payrolls}
        keyExtractor={(item) => item.id}
        onRowClick={(item) => setSelectedPayrollId(item.id)}
        isLoading={isLoading}
        emptyState={{
          icon: Inbox,
          title: t("payroll:managementPayslips.management.emptyTitle"),
          description: t("payroll:managementPayslips.management.emptyDescription"),
        }}
        pagination={paginationConfig}
      />

      {selectedPayrollId && (
        <PayrollDetailSheet payrollId={selectedPayrollId} onClose={handleCloseDetail} />
      )}
    </>
  )
}
