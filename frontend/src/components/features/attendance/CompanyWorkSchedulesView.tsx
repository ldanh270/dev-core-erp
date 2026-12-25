import { DataTablePage } from "@/components/common"
import { useCompanyWorkSchedules } from "@/hooks/attendance/use-company-work-schedules"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

import { CompanyWorkSchedulesToolbar } from "./CompanyWorkSchedulesToolbar"
import { useCompanyWorkSchedulesColumns } from "./company-work-schedules.columns"

/**
 * Displays company-wide weekly work schedules in a paginated table.
 * UI only; schedule/holiday fetching and state live in `useCompanyWorkSchedules`.
 */
export function CompanyWorkSchedulesView() {
  const { t } = useLocale()
  const {
    selectedDate,
    setSelectedDate,
    employeeSearch,
    handleSearch,
    currentPage,
    setCurrentPage,
    pageSize,
    handleItemsPerPageChange,
    weekRangeLabel,
    weekDates,
    employees,
    employeeData,
    schedulesMap,
    holidaysByDate,
    isOverallLoading,
    isOverallFetching,
  } = useCompanyWorkSchedules()

  const columns = useCompanyWorkSchedulesColumns({
    weekDates,
    schedulesMap,
    holidaysByDate,
  })

  return (
    <DataTablePage<IEmployee>
      title={t("attendance:scannerCalendar.companySchedules.title")}
      description={t("attendance:scannerCalendar.companySchedules.description")}
      variant="viewport"
      search={{
        placeholder: t("attendance:scannerCalendar.companySchedules.searchPlaceholder"),
        value: employeeSearch,
        onSearch: handleSearch,
        onClear: () => handleSearch(""),
      }}
      toolbarActions={
        <CompanyWorkSchedulesToolbar
          weekRangeLabel={weekRangeLabel}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      }
      columns={columns}
      data={employees}
      keyExtractor={(employee) => employee.id}
      isLoading={isOverallLoading}
      isFetching={isOverallFetching}
      emptyState={{
        title: employeeSearch
          ? t("attendance:scannerCalendar.companySchedules.emptySearchTitle")
          : t("common:table.emptyTitle"),
        description: employeeSearch
          ? t("attendance:scannerCalendar.companySchedules.emptySearchDescription", {
              keyword: employeeSearch,
            })
          : t("attendance:scannerCalendar.companySchedules.emptyDescription"),
      }}
      pagination={{
        currentPage,
        totalPages: employeeData?.meta.totalPages ?? 1,
        totalItems: employeeData?.meta.total ?? 0,
        itemsPerPage: pageSize,
        onPageChange: setCurrentPage,
        onItemsPerPageChange: handleItemsPerPageChange,
      }}
    />
  )
}
