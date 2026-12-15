import { DataTablePage } from "@/components/common"
import { EmployeeCreateModal } from "@/components/features/employees/EmployeeCreateModal"
import { EmployeeDetailsDrawer } from "@/components/features/employees/EmployeeDetailsDrawer"
import { EmployeeEditDrawer } from "@/components/features/employees/EmployeeEditDrawer"
import { EmployeeExportButton } from "@/components/features/employees/EmployeeExportButton"
import { useEmployeeListColumns } from "@/components/features/employees/employee-list-columns"
import { ROUTES } from "@/config/routes.config"
import { useEmployeeMaster } from "@/hooks/employees/use-employee-master"
import { routerNavigate } from "@/lib/router-navigator"

import { Plus } from "lucide-react"

/**
 * Standardized Employee List view powered by DataTablePage master component.
 * Pure dumb UI; query, pagination, search, and action handlers live in `useEmployeeMaster`.
 */
export default function EmployeeList() {
  const {
    query,
    tabsConfig,
    paginationConfig,
    isCreateModalOpen,
    setIsCreateModalOpen,
    editEmployee,
    setEditEmployee,
    viewingEmployeeId,
    setViewingEmployeeId,
    data,
    isLoading,
    isFetching,
    handleSearchKeyword,
    handleResetFilters,
    handleDelete,
    handleReinstate,
    handleUnlock,
    isAdminOrManager,
  } = useEmployeeMaster()

  const columns = useEmployeeListColumns({
    isAdminOrManager,
    onDelete: handleDelete,
    onReinstate: handleReinstate,
    onUnlock: handleUnlock,
    onEdit: setEditEmployee,
    onView: setViewingEmployeeId,
  })

  return (
    <DataTablePage
      title="Nhân sự"
      description="Quản lý hồ sơ toàn bộ nhân sự công ty."
      primaryAction={
        isAdminOrManager
          ? {
              label: "Thêm nhân sự",
              icon: Plus,
              onClick: () => routerNavigate(ROUTES.HRM.CREATE_EMPLOYEE),
            }
          : undefined
      }
      toolbarActions={<EmployeeExportButton />}
      tabs={tabsConfig}
      search={{
        placeholder: "Tìm kiếm họ tên, email...",
        value: query.search || "",
        onSearch: handleSearchKeyword,
      }}
      columns={columns}
      data={data?.data || []}
      keyExtractor={(employee) => employee.id}
      onRowClick={(employee) => {
        setViewingEmployeeId(employee.id)
      }}
      activeRowKey={viewingEmployeeId}
      isLoading={isLoading || isFetching}
      emptyState={{
        title: "Chưa có nhân sự nào",
        description: "Bắt đầu tạo hồ sơ nhân sự mới cho công ty.",
      }}
      onResetFilters={handleResetFilters}
      pagination={paginationConfig}
      extraContent={
        <>
          <EmployeeCreateModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
          />
          <EmployeeEditDrawer
            isOpen={Boolean(editEmployee)}
            onClose={() => setEditEmployee(null)}
            employee={editEmployee}
          />
          <EmployeeDetailsDrawer
            employeeId={viewingEmployeeId}
            onClose={() => setViewingEmployeeId(null)}
            onEdit={setEditEmployee}
          />
        </>
      }
    />
  )
}
