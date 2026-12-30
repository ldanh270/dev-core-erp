import { DataTablePage } from "@/components/common"
import { PayslipDetailContent } from "@/components/features/payroll/PayslipDetailContent"
import { useMyPayslipsColumns } from "@/components/features/payroll/use-my-payslips-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useMyPayslipsManagement } from "@/hooks/payroll/use-my-payslips-management"
import { useLocale } from "@/hooks/use-locale"
import type { IPayslip } from "@/types/payroll.types"

import { Inbox } from "lucide-react"

/**
 * Displays the employee's payslips and opens the detail view referenced by a notification.
 */
export default function MyPayslips() {
  const { t } = useLocale()
  const {
    view,
    selectedPayslip,
    searchTerm,
    page,
    limit,
    isLoading,
    paginatedPayslips,
    totalItems,
    totalPages,
    handleCloseDetail,
    handleSelectPayslip,
    handleSearch,
    handlePageChange,
    handleLimitChange,
  } = useMyPayslipsManagement()

  const columns = useMyPayslipsColumns({
    page,
    limit,
    onSelectPayslip: handleSelectPayslip,
  })

  return (
    <DataTablePage<IPayslip>
      title={t("payroll:managementPayslips.myPayslips.title")}
      description={t("payroll:managementPayslips.myPayslips.description")}
      variant="viewport"
      data={paginatedPayslips}
      columns={columns}
      isLoading={isLoading}
      keyExtractor={(payslip) => payslip.id}
      onRowClick={handleSelectPayslip}
      detailDrawer={{
        isOpen: view !== "list",
        selectedItem: selectedPayslip,
        onClose: handleCloseDetail,
        title: () => t("payroll:managementPayslips.payslipDetail.title"),
        description: (payslip) => {
          const periodMonth = payslip?.periodMonth ?? payslip?.payroll?.periodMonth
          const periodYear = payslip?.periodYear ?? payslip?.payroll?.periodYear
          return payslip && periodMonth
            ? t("payroll:managementPayslips.payslipDetail.periodDescription", {
                month: periodMonth,
                year: periodYear ?? "",
              })
            : undefined
        },
        render: (payslip) => <PayslipDetailContent payslip={payslip} />,
        widthClassName: "w-full sm:max-w-3xl",
      }}
      search={{
        value: searchTerm,
        debounceMs: SYSTEM_CONFIG.SEARCH.DEBOUNCE_MS,
        onSearch: handleSearch,
        placeholder: t("payroll:managementPayslips.myPayslips.searchPlaceholder"),
      }}
      emptyState={{
        icon: Inbox,
        title: searchTerm.trim()
          ? t("payroll:managementPayslips.myPayslips.emptySearchTitle")
          : t("payroll:managementPayslips.myPayslips.emptyTitle"),
        description: searchTerm.trim()
          ? t("payroll:managementPayslips.myPayslips.emptySearchDescription", {
              keyword: searchTerm,
            })
          : t("payroll:managementPayslips.myPayslips.emptyDescription"),
      }}
      pagination={{
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        onPageChange: handlePageChange,
        onItemsPerPageChange: handleLimitChange,
        pageSizeOptions: SYSTEM_CONFIG.PAGINATION.PAGE_SIZE_OPTIONS as unknown as number[],
      }}
    />
  )
}
