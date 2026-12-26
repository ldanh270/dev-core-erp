import { DataTablePage } from "@/components/common"
import { useInsuranceColumns } from "@/components/features/employees/insurance-columns"
import { useInsuranceManagement } from "@/hooks/employees/use-insurance-management"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

import { Plus } from "lucide-react"

/**
 * Standardized Social & Health Insurance management page.
 * Thin declarative composition shell powered by DataTablePage and useInsuranceManagement hook.
 */
export default function InsurancePage() {
  const { t } = useLocale()
  const {
    employees,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
    currentPage,
    pageSize,
    searchTerm,
    handleSearch,
    handlePageChange,
    handleLimitChange,
  } = useInsuranceManagement()

  const columns = useInsuranceColumns()

  return (
    <DataTablePage<IEmployee>
      title={t("employees:contractsInsurance.insurancePage.title")}
      description={t("employees:contractsInsurance.insurancePage.description")}
      density="compact"
      primaryAction={{
        label: t("employees:contractsInsurance.insurancePage.updateAction"),
        icon: Plus,
        onClick: () => {
          // Placeholder for batch update modal
        },
      }}
      search={{
        placeholder: t("employees:contractsInsurance.insurancePage.searchPlaceholder"),
        value: searchTerm,
        onSearch: handleSearch,
      }}
      columns={columns}
      data={employees}
      keyExtractor={(employee) => employee.id}
      isLoading={isLoading}
      isFetching={isFetching}
      pagination={{
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage: pageSize,
        onPageChange: handlePageChange,
        onItemsPerPageChange: handleLimitChange,
      }}
    />
  )
}
