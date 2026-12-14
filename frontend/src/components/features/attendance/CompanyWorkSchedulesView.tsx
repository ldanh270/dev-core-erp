import { DataTablePage } from "@/components/common"
import { useCompanyWorkSchedules } from "@/hooks/attendance/use-company-work-schedules"
import type { IEmployee } from "@/types/employee.types"

import { CompanyWorkSchedulesToolbar } from "./CompanyWorkSchedulesToolbar"
import { useCompanyWorkSchedulesColumns } from "./company-work-schedules.columns"

/**
 * Displays company-wide weekly work schedules in a paginated table.
 * UI only; schedule/holiday fetching and state live in `useCompanyWorkSchedules`.
 */
export function CompanyWorkSchedulesView() {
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
  } = useCompanyWorkSchedules()

  const columns = useCompanyWorkSchedulesColumns({
    weekDates,
    schedulesMap,
    holidaysByDate,
  })

  return (
    <DataTablePage<IEmployee>
      title="Lịch làm việc"
      description="Xem lịch làm việc theo tuần của toàn bộ nhân viên."
      variant="viewport"
      search={{
        placeholder: "Tìm tên, email hoặc mã nhân viên...",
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
      emptyState={{
        title: employeeSearch ? "Không tìm thấy nhân viên" : "Không có dữ liệu",
        description: employeeSearch
          ? `Không có nhân viên nào khớp với từ khóa "${employeeSearch}".`
          : "Chưa có nhân viên nào trong danh sách lịch làm việc.",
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
