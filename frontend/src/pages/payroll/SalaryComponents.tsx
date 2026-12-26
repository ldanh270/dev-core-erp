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
import { useLocale } from "@/hooks/use-locale"
import type { ISalaryComponent } from "@/types/payroll.types"

import { Inbox, Plus } from "lucide-react"

/**
 * SalaryComponents — Standardized salary components management page.
 * Thin declarative composition shell powered by DataTablePage, useSalaryComponentsManagement, and useSalaryComponentsColumns.
 */
export default function SalaryComponents() {
  const { t } = useLocale()
  const {
    components,
    isLoading,
    searchTerm,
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

  return view === FORM_VIEW_MODE.CREATE || view === FORM_VIEW_MODE.EDIT ? (
    <SalaryComponentFormPage
      initialData={selectedComponent}
      onSuccess={handleCloseForm}
      onCancel={handleCloseForm}
    />
  ) : (
    <>
      <DataTablePage<ISalaryComponent>
        title={t("payroll:salaryTemplates.salaryComponents.page.title")}
        description={t("payroll:salaryTemplates.salaryComponents.page.description")}
        density="compact"
        primaryAction={{
          label: t("payroll:salaryTemplates.salaryComponents.page.createAction"),
          icon: Plus,
          onClick: handleCreate,
        }}
        search={{
          placeholder: t("payroll:salaryTemplates.salaryComponents.page.searchPlaceholder"),
          value: searchTerm,
          onSearch: handleSearch,
        }}
        columns={columns}
        data={components}
        keyExtractor={(item) => item.id}
        onRowClick={handleEdit}
        isLoading={isLoading}
        emptyState={{
          icon: Inbox,
          title: t("payroll:salaryTemplates.salaryComponents.page.emptyTitle"),
          description: t("payroll:salaryTemplates.salaryComponents.page.emptyDescription"),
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
            <DialogTitle className="text-foreground text-xl">
              {t("payroll:salaryTemplates.common.confirmDeleteTitle")}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground mt-4 text-base">
              {t("payroll:salaryTemplates.salaryComponents.page.deleteDescriptionPrefix")}{" "}
              <span className="font-semibold text-foreground">{componentToDelete?.name}</span>
              {t("payroll:salaryTemplates.common.deleteWarningSuffix")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex items-center justify-end gap-3">
            <Button
              variant="outline"
              className="rounded-full border-border hover:bg-accent px-6 shadow-none cursor-pointer"
              onClick={() => setComponentToDelete(null)}
              disabled={isDeleting}
            >
              {t("actions.cancel")}
            </Button>
            <Button
              variant="destructive"
              className="rounded-full px-6 shadow-none cursor-pointer"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? t("payroll:salaryTemplates.common.deleting") : t("actions.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
