import { PAYROLL_SCOPE_TYPE, type PayrollScopeType } from "@/config/entities/payroll.config"
import { useGeneratePayroll, usePreviewEligibleEmployees } from "@/hooks/payroll/use-payrolls"
import type { IPayrollScopeTargets, IPreviewEligibleEmployeesResult } from "@/types/payroll.types"

import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react"

const PREVIEW_DEBOUNCE_MS = 200
const MONTHS_IN_YEAR = Array.from({ length: 12 }, (_, idx) => idx + 1)

/**
 * Encapsulates dialog state, period selection, debounced eligible-employee preview,
 * duplicate exclusion mapping, and payroll creation submission for `GeneratePayrollModal`.
 *
 * @returns Modal open state, form values/setters, preview diagnostics, and submit/close handlers.
 */
export function useGeneratePayrollModal() {
  const [open, setOpen] = useState(false)
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  const [month, setMonth] = useState<number>(currentMonth)
  const [year, setYear] = useState<number>(currentYear)
  const [name, setName] = useState("")
  const [scopeType, setScopeType] = useState<PayrollScopeType>(PAYROLL_SCOPE_TYPE.ALL)
  const [targets, setTargets] = useState<IPayrollScopeTargets>({})
  const [preview, setPreview] = useState<IPreviewEligibleEmployeesResult | null>(null)
  const [periodExcludedMap, setPeriodExcludedMap] = useState<Map<string, string>>(new Map())

  const { mutateAsync: fetchPreview, isPending: isPreviewing } = usePreviewEligibleEmployees()
  const { mutateAsync: generatePayroll, isPending } = useGeneratePayroll()

  // Fetch all excluded employees for the selected month/year so EMPLOYEES picker hides duplicates
  useEffect(() => {
    if (!open) return
    let cancelled = false
    void fetchPreview({ month, year, scopeType: PAYROLL_SCOPE_TYPE.ALL })
      .then((res) => {
        if (cancelled) return
        setPeriodExcludedMap(
          new Map(res.excludedAlreadyPayrolled.map((e) => [e.id, e.existingPayrollName] as const)),
        )
      })
      .catch(() => {
        // Ignore transient preview errors while changing period filters
      })
    return () => {
      cancelled = true
    }
  }, [open, month, year, fetchPreview])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    const timer = setTimeout(() => {
      void fetchPreview({ month, year, scopeType, targets })
        .then((res) => {
          if (!cancelled) setPreview(res)
        })
        .catch(() => {
          if (!cancelled) setPreview(null)
        })
    }, PREVIEW_DEBOUNCE_MS)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [open, month, year, scopeType, targets, fetchPreview])

  const eligibleCount = preview?.eligibleEmployees.length ?? 0
  const excludedDupCount = preview?.excludedAlreadyPayrolled.length ?? 0
  const excludedNoCfgCount = preview?.excludedMissingSalaryConfig.length ?? 0

  const defaultPlaceholder = useMemo(() => `Bảng lương tháng ${month}/${year}`, [month, year])
  const yearOptions = useMemo(() => [currentYear - 1, currentYear, currentYear + 1], [currentYear])

  const handleClose = useCallback(() => {
    setOpen(false)
  }, [])

  const handleSubmit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault()
      await generatePayroll({
        month,
        year,
        name: name.trim() || undefined,
        scopeType,
        targets,
      })
      setOpen(false)
      setName("")
      setScopeType(PAYROLL_SCOPE_TYPE.ALL)
      setTargets({})
    },
    [generatePayroll, month, name, scopeType, targets, year],
  )

  return {
    open,
    setOpen,
    month,
    setMonth,
    year,
    setYear,
    name,
    setName,
    scopeType,
    setScopeType,
    targets,
    setTargets,
    preview,
    isPreviewing,
    isPending,
    periodExcludedMap,
    eligibleCount,
    excludedDupCount,
    excludedNoCfgCount,
    defaultPlaceholder,
    monthOptions: MONTHS_IN_YEAR,
    yearOptions,
    handleClose,
    handleSubmit,
  }
}
