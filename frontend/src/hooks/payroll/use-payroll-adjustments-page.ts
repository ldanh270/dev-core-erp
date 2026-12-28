import {
  COMPONENT_TYPE,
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
import type {
  IPayrollAdjustment,
  IPayrollScopeTargets,
  IPreviewPayrollAdjustmentResult,
} from "@/types/payroll.types"

import { useCallback, useState } from "react"

/** Adjustment direction subset of `ComponentType`. */
export type AdjustmentKind = typeof COMPONENT_TYPE.ADDITION | typeof COMPONENT_TYPE.DEDUCTION

/** Reconstructs structured scope targets from persisted `PayrollAdjustmentTarget` rows. */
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
 * Encapsulates list search, modal form state, dry-run preview, and CRUD handlers for
 * the `PayrollAdjustments` page.
 *
 * @returns Reactive adjustment list, modal props, and action callbacks.
 */
export function usePayrollAdjustmentsPage() {
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  const [search, setSearch] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingAdjustment, setEditingAdjustment] = useState<IPayrollAdjustment | null>(null)

  const [name, setName] = useState("")
  const [periodMonth, setPeriodMonth] = useState(currentMonth)
  const [periodYear, setPeriodYear] = useState(currentYear)
  const [type, setType] = useState<AdjustmentKind>(COMPONENT_TYPE.ADDITION)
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
    setType(COMPONENT_TYPE.ADDITION)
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

  const handleModalOpenChange = useCallback(
    (open: boolean) => {
      setModalOpen(open)
      if (!open) resetForm()
    },
    [resetForm],
  )

  const buildPayload = useCallback(
    () => ({
      name: name.trim(),
      periodMonth,
      periodYear,
      type,
      isTaxable: type === COMPONENT_TYPE.ADDITION ? isTaxable : false,
      formula: formula.trim(),
      reason: reason.trim(),
      scopeType,
      targets,
    }),
    [formula, isTaxable, name, periodMonth, periodYear, reason, scopeType, targets, type],
  )

  const handlePreview = useCallback(async () => {
    if (!name.trim() || !formula.trim() || !reason.trim()) return
    const res = await previewMutation.mutateAsync(buildPayload())
    setPreview(res)
  }, [buildPayload, formula, name, previewMutation, reason])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      const payload = buildPayload()
      if (editingAdjustment) {
        await updateMutation.mutateAsync({ id: editingAdjustment.id, ...payload })
      } else {
        await createMutation.mutateAsync(payload)
      }
      setModalOpen(false)
      resetForm()
    },
    [buildPayload, createMutation, editingAdjustment, resetForm, updateMutation],
  )

  const handleDelete = useCallback(
    (id: string) => {
      deleteMutation.mutate(id)
    },
    [deleteMutation],
  )

  return {
    currentYear,
    search,
    setSearch,
    adjustments: adjustments ?? [],
    isLoading,
    isDeleting: deleteMutation.isPending,
    openCreateModal,
    openEditModal,
    handleDelete,
    dialogProps: {
      open: modalOpen,
      onOpenChange: handleModalOpenChange,
      isEditing: Boolean(editingAdjustment),
      currentYear,
      name,
      onNameChange: setName,
      periodMonth,
      onPeriodMonthChange: setPeriodMonth,
      periodYear,
      onPeriodYearChange: setPeriodYear,
      type,
      onTypeChange: setType,
      isTaxable,
      onIsTaxableChange: setIsTaxable,
      formula,
      onFormulaChange: setFormula,
      reason,
      onReasonChange: setReason,
      scopeType,
      onScopeTypeChange: setScopeType,
      targets,
      onTargetsChange: setTargets,
      preview,
      isPreviewPending: previewMutation.isPending,
      isSaving: createMutation.isPending || updateMutation.isPending,
      onPreview: handlePreview,
      onSubmit: handleSubmit,
    },
  }
}
