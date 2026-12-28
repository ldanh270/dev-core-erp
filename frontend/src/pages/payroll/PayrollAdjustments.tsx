import { DataTablePage, type IDataTableColumn, StatusPill } from "@/components/common"
import { PayrollAdjustmentFormDialog } from "@/components/features/payroll/PayrollAdjustmentFormDialog"
import { Button } from "@/components/ui/button"
import { COMPONENT_TYPE, getPayrollScopeLabel } from "@/config/entities/payroll.config"
import { usePayrollAdjustmentsPage } from "@/hooks/payroll/use-payroll-adjustments-page"
import type { IPayrollAdjustment } from "@/types/payroll.types"

import { useMemo } from "react"

import { Inbox, Pencil, Plus, Trash2 } from "lucide-react"

/**
 * PayrollAdjustments — Thin declarative page shell managing period-scoped bonuses/penalties.
 * All form state, preview logic, and mutations live in `usePayrollAdjustmentsPage`.
 */
export default function PayrollAdjustments() {
  const {
    search,
    setSearch,
    adjustments,
    isLoading,
    isDeleting,
    openCreateModal,
    openEditModal,
    handleDelete,
    dialogProps,
  } = usePayrollAdjustmentsPage()

  const columns = useMemo<IDataTableColumn<IPayrollAdjustment>[]>(
    () => [
      {
        id: "period",
        header: "Kỳ lương",
        width: "110px",
        cell: (item) => (
          <span className="font-mono font-semibold text-xs">
            T{item.periodMonth}/{item.periodYear}
          </span>
        ),
      },
      {
        id: "name",
        header: "Khoản phát sinh",
        width: "240px",
        cell: (item) => (
          <div className="flex flex-col">
            <span className="font-medium text-foreground">{item.name}</span>
            <span className="text-xs text-muted-foreground">{item.reason}</span>
          </div>
        ),
      },
      {
        id: "type",
        header: "Loại",
        width: "120px",
        cell: (item) => (
          <StatusPill
            label={item.type === COMPONENT_TYPE.ADDITION ? "Thưởng (+)" : "Phạt (-)"}
            variant={item.type === COMPONENT_TYPE.ADDITION ? "success" : "danger"}
          />
        ),
      },
      {
        id: "isTaxable",
        header: "Thuế TNCN",
        width: "110px",
        align: "center",
        cell: (item) =>
          item.type === COMPONENT_TYPE.ADDITION ? (
            <StatusPill
              label={item.isTaxable ? "Chịu thuế" : "Miễn thuế"}
              variant={item.isTaxable ? "info" : "neutral"}
            />
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "scope",
        header: "Phạm vi áp dụng",
        width: "160px",
        cell: (item) => (
          <span className="text-xs text-muted-foreground">
            {getPayrollScopeLabel(item.scopeType)}
          </span>
        ),
      },
      {
        id: "formula",
        header: "Giá trị / Công thức Excel",
        width: "220px",
        cell: (item) => (
          <span className="font-mono text-xs bg-muted/60 px-2 py-0.5 rounded-md">
            {item.formula}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        width: "100px",
        align: "right",
        cell: (item) => (
          <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full text-muted-foreground hover:text-foreground"
              aria-label="Chỉnh sửa khoản phát sinh"
              onClick={() => openEditModal(item)}
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full text-destructive hover:bg-destructive/10"
              aria-label="Xóa khoản phát sinh"
              onClick={() => handleDelete(item.id)}
              disabled={isDeleting}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ),
      },
    ],
    [handleDelete, isDeleting, openEditModal],
  )

  return (
    <>
      <DataTablePage<IPayrollAdjustment>
        title="Phát sinh thưởng / phạt theo kỳ (Apply)"
        description="Tạo độc lập các khoản thưởng/phạt theo kỳ bằng số tiền cố định hoặc công thức Excel. Nếu kỳ đã có bảng lương nháp (DRAFT), hệ thống sẽ tự động đồng bộ và tính lại."
        density="compact"
        primaryAction={{
          label: "Tạo khoản phát sinh",
          icon: Plus,
          onClick: openCreateModal,
        }}
        search={{
          placeholder: "Tìm theo tên khoản, mã hoặc lý do...",
          value: search,
          onSearch: setSearch,
        }}
        columns={columns}
        data={adjustments}
        keyExtractor={(item) => item.id}
        onRowClick={openEditModal}
        isLoading={isLoading}
        emptyState={{
          icon: Inbox,
          title: "Chưa có khoản phát sinh nào",
          description: "Tạo khoản thưởng hoặc phạt phát sinh để tự động áp dụng vào kỳ lương.",
        }}
      />

      <PayrollAdjustmentFormDialog {...dialogProps} />
    </>
  )
}
