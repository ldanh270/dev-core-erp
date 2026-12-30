import type { ICustomFormulaVariable } from "@/components/features/payroll/ExcelFormulaInput"
import {
  useLeavePolicy,
  usePreviewLeaveFormula,
  useUpdateLeavePolicy,
} from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"
import type { LeaveEmployeeType } from "@/lib/api/leave.api"
import { toast } from "@/lib/toast"

import { useCallback, useEffect, useState } from "react"

/** Ordered list of employee classifications eligible for leave policy selection. */
export const LEAVE_POLICY_EMPLOYEE_TYPES: readonly LeaveEmployeeType[] = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACTOR",
  "INTERN",
] as const

/** Formula autocomplete variables exposed for annual leave quota expressions. */
export const LEAVE_QUOTA_CUSTOM_VARS: readonly ICustomFormulaVariable[] = [
  { code: "annualBase", name: "Quỹ phép năm cơ sở", description: "Số ngày phép năm chuẩn (vd 12)" },
  {
    code: "hireMonth",
    name: "Tháng vào làm",
    description: "Tháng bắt đầu làm việc trong năm (1-12)",
  },
  {
    code: "hireDay",
    name: "Ngày vào làm",
    description: "Ngày bắt đầu làm việc trong tháng (1-31)",
  },
  {
    code: "workedMonthsInYear",
    name: "Số tháng làm trong năm",
    description: "Số tháng tính phép trong năm",
  },
  {
    code: "seniorityYears",
    name: "Số năm thâm niên",
    description: "Số năm công tác tròn (cộng thêm phép thâm niên)",
  },
  {
    code: "isEligibleType",
    name: "Thuộc nhóm hưởng phép",
    description: "1 nếu hợp lệ, 0 nếu không",
  },
]

/** Formula autocomplete variables exposed for year-end leave carry-over expressions. */
export const LEAVE_CARRY_OVER_CUSTOM_VARS: readonly ICustomFormulaVariable[] = [
  {
    code: "prevRemaining",
    name: "Phép tồn năm trước",
    description: "Số ngày phép chưa dùng hết năm trước",
  },
  {
    code: "maxCarryOver",
    name: "Trần chuyển phép",
    description: "Số ngày tối đa được phép chuyển sang năm mới",
  },
  { code: "annualBase", name: "Quỹ phép năm cơ sở", description: "Số ngày phép năm chuẩn" },
  { code: "seniorityYears", name: "Số năm thâm niên", description: "Số năm công tác tròn" },
]

/** Controlled form state for company-wide leave policy fields. */
export interface ILeavePolicyFormState {
  annualQuotaDays: string
  quotaFormula: string
  carryOverEnabled: boolean
  maxCarryOverDays: string
  carryOverFormula: string
  carryOverExpiryMonth: string
  eligibleEmployeeTypes: LeaveEmployeeType[]
  allowBackdatedLeave: boolean
  maxBackdateDays: string
  cutoffMinutesBeforeShift: string
}

/** Sample input values used when dry-running quota or carry-over formulas. */
export interface ILeavePolicyPreviewInputs {
  sampleHireDate: string
  sampleYear: string
  samplePrevRemaining: string
}

/** Dry-run evaluation outcome returned by the leave formula preview endpoint. */
export interface ILeavePolicyPreviewResult {
  valid: boolean
  previewValue?: number
  error?: string
}

/** Resolves the localized display label for a leave-eligible employee classification. */
export function getLeaveEmployeeTypeLabel(
  empType: LeaveEmployeeType,
  t: ReturnType<typeof useLocale>["t"],
): string {
  switch (empType) {
    case "FULL_TIME":
      return t("leave:employeeTypes.FULL_TIME")
    case "PART_TIME":
      return t("leave:employeeTypes.PART_TIME")
    case "CONTRACTOR":
      return t("leave:employeeTypes.CONTRACTOR")
    case "INTERN":
      return t("leave:employeeTypes.INTERN")
  }
}

/**
 * Encapsulates leave policy fetching, controlled form synchronization, formula dry-run
 * previewing, and persistence mutations for the `LeavePolicySettings` page.
 *
 * @returns Policy form values, preview state, loading/saving flags, and update callbacks.
 */
export function useLeavePolicySettings() {
  const { t } = useLocale()
  const { data: policy, isLoading } = useLeavePolicy()
  const updatePolicy = useUpdateLeavePolicy()
  const previewMutation = usePreviewLeaveFormula()

  const [annualQuotaDays, setAnnualQuotaDays] = useState("12")
  const [quotaFormula, setQuotaFormula] = useState("")
  const [carryOverEnabled, setCarryOverEnabled] = useState(true)
  const [maxCarryOverDays, setMaxCarryOverDays] = useState("5")
  const [carryOverFormula, setCarryOverFormula] = useState("")
  const [carryOverExpiryMonth, setCarryOverExpiryMonth] = useState("")
  const [eligibleEmployeeTypes, setEligibleEmployeeTypes] = useState<LeaveEmployeeType[]>([
    "FULL_TIME",
  ])
  const [allowBackdatedLeave, setAllowBackdatedLeave] = useState(true)
  const [maxBackdateDays, setMaxBackdateDays] = useState("3")
  const [cutoffMinutesBeforeShift, setCutoffMinutesBeforeShift] = useState("0")

  const [sampleHireDate, setSampleHireDate] = useState(`${new Date().getFullYear()}-07-10`)
  const [sampleYear, setSampleYear] = useState(String(new Date().getFullYear()))
  const [samplePrevRemaining, setSamplePrevRemaining] = useState("8")
  const [previewResult, setPreviewResult] = useState<ILeavePolicyPreviewResult | null>(null)

  useEffect(() => {
    if (!policy) return
    setAnnualQuotaDays(String(policy.annualQuotaDays))
    setQuotaFormula(policy.quotaFormula)
    setCarryOverEnabled(policy.carryOverEnabled)
    setMaxCarryOverDays(policy.maxCarryOverDays !== null ? String(policy.maxCarryOverDays) : "")
    setCarryOverFormula(policy.carryOverFormula)
    setCarryOverExpiryMonth(
      policy.carryOverExpiryMonth !== null ? String(policy.carryOverExpiryMonth) : "",
    )
    setEligibleEmployeeTypes(policy.eligibleEmployeeTypes)
    setAllowBackdatedLeave(policy.allowBackdatedLeave)
    setMaxBackdateDays(String(policy.maxBackdateDays))
    setCutoffMinutesBeforeShift(String(policy.cutoffMinutesBeforeShift))
  }, [policy])

  const handleToggleType = useCallback((empType: LeaveEmployeeType) => {
    setEligibleEmployeeTypes((prev) =>
      prev.includes(empType) ? prev.filter((item) => item !== empType) : [...prev, empType],
    )
  }, [])

  const handlePreview = useCallback(
    (kind: "QUOTA" | "CARRY_OVER") => {
      previewMutation.mutate(
        {
          kind,
          formula: kind === "QUOTA" ? quotaFormula : carryOverFormula,
          annualQuotaDays: Number(annualQuotaDays) || 0,
          maxCarryOverDays: maxCarryOverDays.trim() ? Number(maxCarryOverDays) : null,
          hireDate: sampleHireDate,
          year: Number(sampleYear) || new Date().getFullYear(),
          prevRemaining: Number(samplePrevRemaining) || 0,
          employeeType: eligibleEmployeeTypes[0] ?? "FULL_TIME",
          eligibleEmployeeTypes,
        },
        {
          onSuccess: (res) => {
            setPreviewResult(res)
          },
        },
      )
    },
    [
      annualQuotaDays,
      carryOverFormula,
      eligibleEmployeeTypes,
      maxCarryOverDays,
      previewMutation,
      quotaFormula,
      sampleHireDate,
      samplePrevRemaining,
      sampleYear,
    ],
  )

  const handleSave = useCallback(() => {
    updatePolicy.mutate(
      {
        annualQuotaDays: Number(annualQuotaDays) || 0,
        quotaFormula: quotaFormula.trim(),
        carryOverEnabled,
        maxCarryOverDays: maxCarryOverDays.trim() ? Number(maxCarryOverDays) : null,
        carryOverFormula: carryOverFormula.trim(),
        carryOverExpiryMonth: carryOverExpiryMonth.trim() ? Number(carryOverExpiryMonth) : null,
        eligibleEmployeeTypes,
        allowBackdatedLeave,
        maxBackdateDays: Number(maxBackdateDays) || 0,
        cutoffMinutesBeforeShift: Number(cutoffMinutesBeforeShift) || 0,
      },
      {
        onSuccess: () => {
          toast.success(t("leave:policyPage.saveSuccess"))
        },
        onError: (err: unknown) => {
          const message = err instanceof Error ? err.message : t("leave:policyPage.saveError")
          toast.error(message)
        },
      },
    )
  }, [
    allowBackdatedLeave,
    annualQuotaDays,
    carryOverEnabled,
    carryOverExpiryMonth,
    carryOverFormula,
    cutoffMinutesBeforeShift,
    eligibleEmployeeTypes,
    maxBackdateDays,
    maxCarryOverDays,
    quotaFormula,
    t,
    updatePolicy,
  ])

  const canSave = !isLoading && !updatePolicy.isPending && eligibleEmployeeTypes.length > 0

  return {
    isLoading,
    isSaving: updatePolicy.isPending,
    isPreviewing: previewMutation.isPending,
    canSave,
    annualQuotaDays,
    setAnnualQuotaDays,
    quotaFormula,
    setQuotaFormula,
    carryOverEnabled,
    setCarryOverEnabled,
    maxCarryOverDays,
    setMaxCarryOverDays,
    carryOverFormula,
    setCarryOverFormula,
    carryOverExpiryMonth,
    setCarryOverExpiryMonth,
    eligibleEmployeeTypes,
    allowBackdatedLeave,
    setAllowBackdatedLeave,
    maxBackdateDays,
    setMaxBackdateDays,
    cutoffMinutesBeforeShift,
    setCutoffMinutesBeforeShift,
    sampleHireDate,
    setSampleHireDate,
    sampleYear,
    setSampleYear,
    samplePrevRemaining,
    setSamplePrevRemaining,
    previewResult,
    handleToggleType,
    handlePreview,
    handleSave,
  }
}
