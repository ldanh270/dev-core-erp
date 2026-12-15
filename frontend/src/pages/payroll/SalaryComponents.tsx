import { DataTablePage } from "@/components/common"
import { SalaryComponentFormPage } from "@/components/features/payroll/SalaryComponentFormPage"
import { useSalaryComponentsColumns } from "@/components/features/payroll/use-salary-components-columns"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FORM_VIEW_MODE } from "@/config/entities/payroll.config"
import { useSalaryComponentsManagement } from "@/hooks/payroll/use-salary-components-management"
import type { ISalaryComponent } from "@/types/payroll.types"

import { Inbox, Plus } from "lucide-react"

/**
 * SalaryComponents — Standardized salary components management page.
 * Thin declarative composition shell powered by DataTablePage, useSalaryComponentsManagement, and useSalaryComponentsColumns.
 */
export default function SalaryComponents() {
  const {
    components,
    isLoading,
    totalItems,
    totalPages,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    view,
    selectedComponent,
    componentToDelete,
    setComponentToDelete,
    isDeleting,
    handleCreate,
    handleEdit,
    handleCloseForm,
    handleDelete,
    handleSearch,
  } = useSalaryComponentsManagement()

  const columns = useSalaryComponentsColumns({
    currentPage,
    pageSize,
    onEdit: handleEdit,
    onDelete: setComponentToDelete,
  })

  if (view === FORM_VIEW_MODE.CREATE || view === FORM_VIEW_MODE.EDIT) {
    return (
      <SalaryComponentFormPage
        initialData={selectedComponent}
        onSuccess={handleCloseForm}
        onCancel={handleCloseForm}
      />
    )
  }

  return (
    <>
      <DataTablePage<ISalaryComponent>
        title="Thành phần lương"
        description="Quản lý danh mục các khoản phụ cấp, giảm trừ và công thức lương"
        density="compact"
        primaryAction={{
          label: "Thêm thành phần",
          icon: Plus,
          onClick: handleCreate,
        }}
        search={{
          placeholder: "Tìm theo tên hoặc công thức...",
          onSearch: handleSearch,
        }}
        columns={columns}
        data={components}
        keyExtractor={(item) => item.id}
        onRowClick={handleEdit}
        isLoading={isLoading}
        emptyState={{
          icon: Inbox,
          title: "Chưa có thành phần lương nào",
          description: "Thêm thành phần đầu tiên để bắt đầu xây dựng mẫu phiếu lương.",
        }}
        pagination={{
          currentPage,
          totalPages,
          totalItems,
          itemsPerPage: pageSize,
          onPageChange: setCurrentPage,
          onItemsPerPageChange: setPageSize,
        }}
      />

      <Dialog
        open={Boolean(componentToDelete)}
        onOpenChange={(open) => {
          if (!open) setComponentToDelete(null)
        }}
      >
        <DialogContent className="sm:max-w-md rounded-xl border border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground text-xl">Xác nhận xoá</DialogTitle>
            <DialogDescription className="text-muted-foreground mt-4 text-base">
              Bạn có chắc chắn muốn xoá thành phần lương{" "}
              <span className="font-semibold text-foreground">{componentToDelete?.name}</span>? Hành
              động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex items-center justify-end gap-3">
            <Button
              variant="outline"
              className="rounded-full border-border hover:bg-accent px-6 shadow-none cursor-pointer"
              onClick={() => setComponentToDelete(null)}
              disabled={isDeleting}
            >
              Huỷ
            </Button>
            <Button
              variant="destructive"
              className="rounded-full px-6 shadow-none cursor-pointer"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Đang xoá..." : "Xoá"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
