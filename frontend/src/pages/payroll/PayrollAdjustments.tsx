import { DataTablePage, type IDataTableColumn, StatusPill } from "@/components/common"
import { ExcelFormulaInput } from "@/components/features/payroll/ExcelFormulaInput"
import { PayrollScopeSelector } from "@/components/features/payroll/PayrollScopeSelector"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  COMPONENT_TYPE,
  PAYROLL_SCOPE_LABELS,
  PAYROLL_SCOPE_TYPE,
  type PayrollScopeType,
} from "@/config/entities/payroll.config"
import {
  useCreatePayrollAdjustment,
  useDeletePayrollAdjustment,
  usePayrollAdjustments,
  usePreviewPayrollAdjustment,
  useUpdatePayrollAdjustment,
} from "@/hooks/payroll/use-payroll-adjustments"
import { formatCurrency } from "@/lib/utils"
import type {
  IPayrollAdjustment,
  IPayrollScopeTargets,
  IPreviewPayrollAdjustmentResult,
} from "@/types/payroll.types"

import { useCallback, useMemo, useState } from "react"

import { AlertTriangle, CheckCircle2, Inbox, Pencil, Plus, Sparkles, Trash2 } from "lucide-react"

/** Reconstructs structured scope targets from persisted PayrollAdjustmentTarget rows. */
function mapAdjustmentTargetsToScope(
  rows: IPayrollAdjustment["targets"] | undefined,
): IPayrollScopeTargets {
  if (!rows || rows.length === 0) return {}
  const positionIds = rows.map((r) => r.positionId).filter((v): v is string => Boolean(v))
  const employeeTypes = rows.map((r) => r.employeeType).filter((v): v is string => Boolean(v))
  const workScheduleTypes = rows
    .map((r) => r.workScheduleType)
    .filter((v): v is string => Boolean(v))
  const employeeIds = rows.map((r) => r.employeeId).filter((v): v is string => Boolean(v))
  return {
    ...(positionIds.length > 0 ? { positionIds } : {}),
    ...(employeeTypes.length > 0 ? { employeeTypes } : {}),
    ...(workScheduleTypes.length > 0 ? { workScheduleTypes } : {}),
    ...(employeeIds.length > 0 ? { employeeIds } : {}),
  }
}

/**
 * PayrollAdjustments — Manages independent period-scoped bonus/penalty items (`Apply`)
 * supporting Excel formulas, taxability (`isTaxable`), and automatic sync into DRAFT payrolls.
 */
export default function PayrollAdjustments() {
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  const [search, setSearch] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingAdjustment, setEditingAdjustment] = useState<IPayrollAdjustment | null>(null)

  // Form state
  const [name, setName] = useState("")
  const [periodMonth, setPeriodMonth] = useState(currentMonth)
  const [periodYear, setPeriodYear] = useState(currentYear)
  const [type, setType] = useState<"ADDITION" | "DEDUCTION">("ADDITION")
  const [isTaxable, setIsTaxable] = useState(true)
  const [formula, setFormula] = useState("")
  const [reason, setReason] = useState("")
  const [scopeType, setScopeType] = useState<PayrollScopeType>(PAYROLL_SCOPE_TYPE.ALL)
  const [targets, setTargets] = useState<IPayrollScopeTargets>({})
  const [preview, setPreview] = useState<IPreviewPayrollAdjustmentResult | null>(null)

  const { data: adjustments, isLoading } = usePayrollAdjustments({ search: search || undefined })
  const previewMutation = usePreviewPayrollAdjustment()
  const createMutation = useCreatePayrollAdjustment()
  const updateMutation = useUpdatePayrollAdjustment()
  const deleteMutation = useDeletePayrollAdjustment()

  const resetForm = useCallback(() => {
    setEditingAdjustment(null)
    setName("")
    setPeriodMonth(currentMonth)
    setPeriodYear(currentYear)
    setType("ADDITION")
    setIsTaxable(true)
    setFormula("")
    setReason("")
    setScopeType(PAYROLL_SCOPE_TYPE.ALL)
    setTargets({})
    setPreview(null)
  }, [currentMonth, currentYear])

  const openCreateModal = useCallback(() => {
    resetForm()
    setModalOpen(true)
  }, [resetForm])

  const openEditModal = useCallback((item: IPayrollAdjustment) => {
    setEditingAdjustment(item)
    setName(item.name)
    setPeriodMonth(item.periodMonth)
    setPeriodYear(item.periodYear)
    setType(item.type)
    setIsTaxable(item.isTaxable)
    setFormula(item.formula)
    setReason(item.reason)
    setScopeType(item.scopeType)
    setTargets(mapAdjustmentTargetsToScope(item.targets))
    setPreview(null)
    setModalOpen(true)
  }, [])

  const handlePreview = async () => {
    if (!name.trim() || !formula.trim() || !reason.trim()) return
    const res = await previewMutation.mutateAsync({
      name: name.trim(),
      periodMonth,
      periodYear,
      type,
      isTaxable: type === "ADDITION" ? isTaxable : false,
      formula: formula.trim(),
      reason: reason.trim(),
      scopeType,
      targets,
    })
    setPreview(res)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      name: name.trim(),
      periodMonth,
      periodYear,
      type,
      isTaxable: type === "ADDITION" ? isTaxable : false,
      formula: formula.trim(),
      reason: reason.trim(),
      scopeType,
      targets,
    }
    if (editingAdjustment) {
      await updateMutation.mutateAsync({ id: editingAdjustment.id, ...payload })
    } else {
      await createMutation.mutateAsync(payload)
    }
    setModalOpen(false)
    resetForm()
  }

  const isSaving = createMutation.isPending || updateMutation.isPending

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
            {PAYROLL_SCOPE_LABELS[item.scopeType] ?? item.scopeType}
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
              onClick={() => deleteMutation.mutate(item.id)}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ),
      },
    ],
    [deleteMutation, openEditModal],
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
        data={adjustments ?? []}
        keyExtractor={(item) => item.id}
        onRowClick={openEditModal}
        isLoading={isLoading}
        emptyState={{
          icon: Inbox,
          title: "Chưa có khoản phát sinh nào",
          description: "Tạo khoản thưởng hoặc phạt phát sinh để tự động áp dụng vào kỳ lương.",
        }}
      />

      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open)
          if (!open) resetForm()
        }}
      >
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl">
          <DialogHeader>
            <DialogTitle>
              {editingAdjustment ? "Chỉnh sửa khoản phát sinh kỳ lương" : "Tạo khoản phát sinh kỳ lương"}
            </DialogTitle>
            <DialogDescription>
              Hỗ trợ nhập số cố định hoặc công thức Excel (vd: <code>baseSalary * 0.1</code>).
              {editingAdjustment
                ? " Nếu kỳ đã có bảng lương nháp (DRAFT), thay đổi sẽ tự động đồng bộ và tính lại."
                : ""}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1 space-y-1.5">
                <Label>Tên khoản *</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VD: Thưởng lễ 30/4"
                  className="rounded-xl"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Tháng *</Label>
                <Select value={String(periodMonth)} onValueChange={(v) => setPeriodMonth(Number(v))}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <SelectItem key={m} value={String(m)}>
                        Tháng {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Năm *</Label>
                <Select value={String(periodYear)} onValueChange={(v) => setPeriodYear(Number(v))}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-1.5">
                <Label>Loại khoản *</Label>
                <Select value={type} onValueChange={(v) => setType(v as "ADDITION" | "DEDUCTION")}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADDITION">Thưởng / Cộng thêm (+)</SelectItem>
                    <SelectItem value="DEDUCTION">Phạt / Khấu trừ (-)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {type === "ADDITION" && (
                <div className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5 mt-4 sm:mt-5">
                  <div>
                    <div className="text-xs font-medium">Tính vào thu nhập chịu thuế TNCN</div>
                    <div className="text-[11px] text-muted-foreground">
                      Tự cộng vào <code>totalTaxableIncome</code>
                    </div>
                  </div>
                  <Switch checked={isTaxable} onCheckedChange={setIsTaxable} />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Giá trị hoặc Công thức Excel *</Label>
              <ExcelFormulaInput
                value={formula}
                onChange={setFormula}
                placeholder="VD: 1000000 hoặc IF(actualWorkingDays >= 20, baseSalary * 0.1, 0)"
              />
            </div>

            <PayrollScopeSelector
              scopeType={scopeType}
              targets={targets}
              onScopeTypeChange={setScopeType}
              onTargetsChange={setTargets}
            />

            <div className="space-y-1.5">
              <Label>Lý do áp dụng *</Label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ghi rõ căn cứ/quyết định áp dụng khoản phát sinh..."
                className="rounded-xl min-h-16"
                required
              />
            </div>

            {preview && (
              <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-1.5 text-xs">
                <div className="flex items-center gap-1.5 text-foreground font-medium">
                  <Sparkles className="size-3.5 text-primary" />
                  Khớp <strong>{preview.matchedEmployeeCount}</strong> nhân viên · Giá trị mẫu:{" "}
                  <strong>{formatCurrency(preview.sampleAmount)}</strong>
                </div>
                {preview.draftPayrollsToSync.length > 0 && (
                  <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="size-3.5" />
                    Sẽ tự động đồng bộ vào:{" "}
                    {preview.draftPayrollsToSync
                      .map((p) => `${p.name} (${p.matchedCount} NV)`)
                      .join(", ")}
                  </div>
                )}
                {preview.lockedPayrollsBlocking.length > 0 && (
                  <div className="flex items-center gap-1.5 text-destructive font-medium">
                    <AlertTriangle className="size-3.5" />
                    Kỳ này có bảng lương đã khóa sổ:{" "}
                    {preview.lockedPayrollsBlocking.map((p) => p.name).join(", ")}.
                  </div>
                )}
              </div>
            )}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => void handlePreview()}
                disabled={!name.trim() || !formula.trim() || !reason.trim() || previewMutation.isPending}
              >
                Kiểm tra & Xem trước
              </Button>
              <Button
                type="submit"
                className="rounded-full"
                disabled={
                  !name.trim() ||
                  !formula.trim() ||
                  !reason.trim() ||
                  isSaving ||
                  Boolean(preview && preview.lockedPayrollsBlocking.length > 0)
                }
              >
                {isSaving
                  ? "Đang lưu..."
                  : editingAdjustment
                    ? "Cập nhật & Đồng bộ"
                    : "Lưu & Áp dụng"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
