import { DataTablePage } from "@/components/common"
import { LeaveBalanceAdjustmentDialog } from "@/components/features/attendance/leave-balances/LeaveBalanceAdjustmentDialog"
import { LeaveBalanceFiltersToolbar } from "@/components/features/attendance/leave-balances/LeaveBalanceFiltersToolbar"
import { LeaveBalanceHistoryDrawer } from "@/components/features/attendance/leave-balances/LeaveBalanceHistoryDrawer"
import { useLeaveBalancesManagement } from "@/hooks/leave/use-leave-balances-management"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployeeLeaveBalanceRow } from "@/lib/api/leave.api"

/**
 * Composes the workforce leave balances management page with server-side pagination,
 * an immutable adjustment history drawer, and an audited adjustment dialog.
 * Presentation only; queries, URL filters, and mutations live in `useLeaveBalancesManagement`.
 */
export default function LeaveBalancesManagement() {
  const { t } = useLocale()
  const {
    year,
    yearInput,
    handleYearInputChange,
    canUpdatePolicy,
    searchTerm,
    setSearchTerm,
    handleClearSearch,
    rows,
    columns,
    isLoading,
    isFetching,
    paginationConfig,
    historyRow,
    detailSummary,
    isDetailLoading,
    historyColumns,
    closeHistoryDrawer,
    targetRow,
    closeAdjustDialog,
    availableAdjustmentTypes,
    adjType,
    setAdjType,
    adjDays,
    setAdjDays,
    adjReason,
    setAdjReason,
    payrollYear,
    setPayrollYear,
    payrollMonth,
    setPayrollMonth,
    isAdjustPending,
    canSubmitAdjustment,
    handleSubmitAdjustment,
  } = useLeaveBalancesManagement()

  return (
    <>
      <DataTablePage<IEmployeeLeaveBalanceRow>
        title={t("leave:adminBalancesPage.title")}
        description={t("leave:adminBalancesPage.description")}
        variant="viewport"
        search={{
          value: searchTerm,
          placeholder: t("leave:adminBalancesPage.searchPlaceholder"),
          onSearch: setSearchTerm,
          onClear: handleClearSearch,
        }}
        filters={
          <LeaveBalanceFiltersToolbar
            yearInput={yearInput}
            canUpdatePolicy={canUpdatePolicy}
            onYearInputChange={handleYearInputChange}
          />
        }
        columns={columns}
        data={rows}
        isLoading={isLoading}
        isFetching={isFetching}
        keyExtractor={(row) => row.employeeId}
        pagination={paginationConfig}
      />

      <LeaveBalanceHistoryDrawer
        year={year}
        historyRow={historyRow}
        detailSummary={detailSummary}
        isLoading={isDetailLoading}
        columns={historyColumns}
        onClose={closeHistoryDrawer}
      />

      <LeaveBalanceAdjustmentDialog
        targetRow={targetRow}
        availableAdjustmentTypes={availableAdjustmentTypes}
        adjType={adjType}
        adjDays={adjDays}
        adjReason={adjReason}
        payrollMonth={payrollMonth}
        payrollYear={payrollYear}
        isPending={isAdjustPending}
        canSubmit={canSubmitAdjustment}
        onAdjTypeChange={setAdjType}
        onAdjDaysChange={setAdjDays}
        onAdjReasonChange={setAdjReason}
        onPayrollMonthChange={setPayrollMonth}
        onPayrollYearChange={setPayrollYear}
        onClose={closeAdjustDialog}
        onSubmit={handleSubmitAdjustment}
      />
    </>
  )
}
