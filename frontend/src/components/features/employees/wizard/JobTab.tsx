import { DatePicker } from "@/components/common"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  EMPLOYMENT_CATEGORY_TYPES,
  WORK_SCHEDULE_TYPE,
  getEmployeeTypeLabel,
} from "@/config/entities/employee.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { usePayslipTemplates } from "@/hooks/payroll/use-payslip-templates"
import { useRoles } from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { usePositions } from "@/hooks/use-position-query"
import { getDefaultPayslipTemplate } from "@/lib/api/payroll.api"
import { getJobFieldError } from "@/lib/employee-form-validation"
import { cn } from "@/lib/utils"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"
import type { IEmployee } from "@/types/employee.types"
import type { IRole } from "@/types/security.types"

import { useEffect, useState } from "react"

import { ChevronDown, ChevronUp } from "lucide-react"

interface IJobTabProps {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  hasAttemptedSubmit?: boolean
}

export function JobTab({ formData, updateField, hasAttemptedSubmit }: IJobTabProps) {
  useLocale()
  const { data: rolesData } = useRoles()
  const roles = Array.isArray(rolesData?.data) ? rolesData.data : []
  const { data: positions = [] } = usePositions()
  const { data: employeesPage } = useEmployees({
    limit: SYSTEM_CONFIG.PAGINATION.BULK_LIMIT,
    status: "ACTIVE",
  })
  const managerCandidates = employeesPage?.data ?? []

  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({})
  const handleBlur = (field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }))
  }

  const employeeCodeError = getJobFieldError("employeeCode", formData.employeeCode)
  const workLocationError = getJobFieldError("workLocation", formData.workLocation)
  const departmentError = getJobFieldError("department", formData.department)
  const positionError = getJobFieldError("positionId", formData.positionId)
  const startDateError = getJobFieldError("startDate", formData.startDate)

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <JobInfoSection
        formData={formData}
        updateField={updateField}
        positions={positions}
        managerCandidates={managerCandidates}
        touchedFields={touchedFields}
        handleBlur={handleBlur}
        hasAttemptedSubmit={hasAttemptedSubmit}
        employeeCodeError={employeeCodeError}
        workLocationError={workLocationError}
        departmentError={departmentError}
        positionError={positionError}
        startDateError={startDateError}
      />

      <JobAccountSection formData={formData} updateField={updateField} roles={roles} />

      <JobPayrollOnboardingSection formData={formData} updateField={updateField} />
    </div>
  )
}

function JobPayrollOnboardingSection({
  formData,
  updateField,
}: {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
}) {
  const { hasPermission } = usePermission()
  const canConfigurePayroll = hasPermission("payroll.create")
  const [openPayroll, setOpenPayroll] = useState(true)
  const [hasManualTemplateChoice, setHasManualTemplateChoice] = useState(false)
  const { data: templates = [] } = usePayslipTemplates()

  useEffect(() => {
    if (!canConfigurePayroll || hasManualTemplateChoice) return
    let cancelled = false
    void getDefaultPayslipTemplate({
      employeeType: formData.employeeType || undefined,
      workScheduleType: formData.workScheduleType || undefined,
    })
      .then((tpl) => {
        if (!cancelled && tpl?.id) {
          updateField("salaryTemplateId", tpl.id)
        }
      })
      .catch(() => {
        // Ignore if user lacks payroll.read or no default template configured
      })
    return () => {
      cancelled = true
    }
  }, [
    canConfigurePayroll,
    formData.employeeType,
    formData.workScheduleType,
    hasManualTemplateChoice,
    updateField,
  ])

  if (!canConfigurePayroll) return null

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <button
        type="button"
        onClick={() => setOpenPayroll(!openPayroll)}
        className="w-full px-6 py-4 flex items-center justify-between bg-muted/50 border-b border-border text-left font-semibold text-sm text-foreground"
      >
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            {openPayroll ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
          <h2 className="font-semibold text-foreground">
            Cấu hình lương ban đầu (Tự động chọn theo mẫu mặc định)
          </h2>
        </div>
      </button>

      {openPayroll && (
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Mẫu phiếu lương áp dụng</Label>
            <Select
              value={formData.salaryTemplateId || "NONE"}
              onValueChange={(v) => {
                setHasManualTemplateChoice(true)
                updateField("salaryTemplateId", v === "NONE" ? "" : v)
              }}
            >
              <SelectTrigger className="rounded-full h-10 bg-muted/40">
                <SelectValue placeholder="Chọn mẫu phiếu lương" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="NONE">Thiết lập sau</SelectItem>
                {templates.map((tpl) => (
                  <SelectItem key={tpl.id} value={tpl.id}>
                    {tpl.name}
                    {tpl.isDefault ? " (Mặc định)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Lương cơ bản ban đầu (VND)</Label>
            <Input
              type="number"
              min={0}
              step={500000}
              value={formData.baseSalary ?? 0}
              onChange={(e) => updateField("baseSalary", Math.max(0, Number(e.target.value) || 0))}
              placeholder="VD: 15000000"
              className="rounded-full bg-muted/40"
            />
          </div>
        </div>
      )}
    </div>
  )
}

function JobInfoSection({
  formData,
  updateField,
  positions,
  managerCandidates,
  touchedFields,
  handleBlur,
  hasAttemptedSubmit,
  employeeCodeError,
  workLocationError,
  departmentError,
  positionError,
  startDateError,
}: {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  positions: Array<{ id: string; name: string }>
  managerCandidates: IEmployee[]
  touchedFields: Record<string, boolean>
  handleBlur: (field: string) => void
  hasAttemptedSubmit?: boolean
  employeeCodeError?: string | null
  workLocationError?: string | null
  departmentError?: string | null
  positionError?: string | null
  startDateError?: string | null
}) {
  const { t } = useLocale()
  const [openJobInfo, setOpenJobInfo] = useState(true)

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <button
        type="button"
        onClick={() => {
          setOpenJobInfo(!openJobInfo)
        }}
        className="w-full px-6 py-4 flex items-center justify-between bg-muted/50 border-b border-border text-left font-semibold text-sm text-foreground"
      >
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            {openJobInfo ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
          <h2 className="font-semibold text-foreground">
            {t("employees:directoryWizard.wizard.job.jobInfoTitle")}
          </h2>
        </div>
      </button>

      {openJobInfo && (
        <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.job.employeeCodeLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              placeholder={t("employees:directoryWizard.wizard.job.employeeCodePlaceholder")}
              value={formData.employeeCode}
              onChange={(e) => {
                updateField("employeeCode", e.target.value)
              }}
              onBlur={() => {
                handleBlur("employeeCode")
              }}
              className={cn(
                "rounded-full bg-muted/40 font-mono",
                (touchedFields.employeeCode || hasAttemptedSubmit) &&
                  employeeCodeError &&
                  "border-destructive ring-1 ring-destructive",
              )}
              required
            />
            {(touchedFields.employeeCode || hasAttemptedSubmit) && employeeCodeError && (
              <p className="text-xs text-destructive font-medium mt-1">{employeeCodeError}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.job.workLocationLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.workLocation}
              onValueChange={(val) => {
                updateField("workLocation", val)
                handleBlur("workLocation")
              }}
            >
              <SelectTrigger
                onBlur={() => {
                  handleBlur("workLocation")
                }}
                className={cn(
                  "rounded-full",
                  (touchedFields.workLocation || hasAttemptedSubmit) &&
                    workLocationError &&
                    "border-destructive ring-1 ring-destructive",
                )}
              >
                <SelectValue
                  placeholder={t("employees:directoryWizard.wizard.job.workLocationPlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hanoi">
                  {t("employees:directoryWizard.wizard.job.workLocations.hanoi")}
                </SelectItem>
                <SelectItem value="hcm">
                  {t("employees:directoryWizard.wizard.job.workLocations.hcm")}
                </SelectItem>
                <SelectItem value="danang">
                  {t("employees:directoryWizard.wizard.job.workLocations.danang")}
                </SelectItem>
              </SelectContent>
            </Select>
            {(touchedFields.workLocation || hasAttemptedSubmit) && workLocationError && (
              <p className="text-xs text-destructive font-medium mt-1">{workLocationError}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.job.departmentLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.department}
              onValueChange={(val) => {
                updateField("department", val)
                handleBlur("department")
              }}
            >
              <SelectTrigger
                onBlur={() => {
                  handleBlur("department")
                }}
                className={cn(
                  "rounded-full",
                  (touchedFields.department || hasAttemptedSubmit) &&
                    departmentError &&
                    "border-destructive ring-1 ring-destructive",
                )}
              >
                <SelectValue
                  placeholder={t("employees:directoryWizard.wizard.job.departmentPlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hr">
                  {t("employees:directoryWizard.wizard.job.departments.hr")}
                </SelectItem>
                <SelectItem value="it">
                  {t("employees:directoryWizard.wizard.job.departments.it")}
                </SelectItem>
                <SelectItem value="sales">
                  {t("employees:directoryWizard.wizard.job.departments.sales")}
                </SelectItem>
                <SelectItem value="accounting">
                  {t("employees:directoryWizard.wizard.job.departments.accounting")}
                </SelectItem>
              </SelectContent>
            </Select>
            {(touchedFields.department || hasAttemptedSubmit) && departmentError && (
              <p className="text-xs text-destructive font-medium mt-1">{departmentError}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.job.positionLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.positionId || undefined}
              onValueChange={(val) => {
                updateField("positionId", val)
                handleBlur("positionId")
              }}
            >
              <SelectTrigger
                onBlur={() => {
                  handleBlur("positionId")
                }}
                className={cn(
                  "rounded-full",
                  (touchedFields.positionId || hasAttemptedSubmit) &&
                    positionError &&
                    "border-destructive ring-1 ring-destructive",
                )}
              >
                <SelectValue
                  placeholder={t("employees:directoryWizard.wizard.job.positionPlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                {positions.map((pos) => (
                  <SelectItem key={pos.id} value={pos.id}>
                    {pos.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(touchedFields.positionId || hasAttemptedSubmit) && positionError && (
              <p className="text-xs text-destructive font-medium mt-1">{positionError}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.job.startDateLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <DatePicker
              value={formData.startDate || null}
              onChange={(val: string | null) => {
                updateField("startDate", val || "")
                handleBlur("startDate")
              }}
              placeholder={t("employees:directoryWizard.wizard.job.startDatePlaceholder")}
            />
            {(touchedFields.startDate || hasAttemptedSubmit) && startDateError && (
              <p className="text-xs text-destructive font-medium mt-1">{startDateError}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.jobFields.employeeTypeLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.employeeType || EMPLOYMENT_CATEGORY_TYPES[0]}
              onValueChange={(val) => {
                updateField("employeeType", val)
              }}
            >
              <SelectTrigger className="rounded-full">
                <SelectValue
                  placeholder={t("employees:directoryWizard.jobFields.employeeTypePlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                {EMPLOYMENT_CATEGORY_TYPES.map((typeKey) => (
                  <SelectItem key={typeKey} value={typeKey}>
                    {getEmployeeTypeLabel(typeKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.job.workScheduleLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.workScheduleType || WORK_SCHEDULE_TYPE.FULL_TIME}
              onValueChange={(val) => {
                updateField("workScheduleType", val)
              }}
            >
              <SelectTrigger className="rounded-full">
                <SelectValue
                  placeholder={t("employees:directoryWizard.wizard.job.workSchedulePlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={WORK_SCHEDULE_TYPE.FULL_TIME}>
                  {t("employees:directoryWizard.wizard.job.workSchedules.fullTime")}
                </SelectItem>
                <SelectItem value={WORK_SCHEDULE_TYPE.PART_TIME}>
                  {t("employees:directoryWizard.wizard.job.workSchedules.partTime")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.job.directManagerLabel")}
            </Label>
            <Select
              value={formData.managerId || "none"}
              onValueChange={(val) => {
                updateField("managerId", val === "none" ? "" : val)
              }}
            >
              <SelectTrigger className="rounded-full">
                <SelectValue
                  placeholder={t("employees:directoryWizard.wizard.job.directManagerPlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">
                  {t("employees:directoryWizard.wizard.job.directManagerPlaceholder")}
                </SelectItem>
                {managerCandidates.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.fullName}
                    {emp.employeeCode ? ` (${emp.employeeCode})` : ` (${emp.username})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  )
}

function JobAccountSection({
  formData,
  updateField,
  roles,
}: {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
  roles: IRole[]
}) {
  const { t } = useLocale()
  const [openAccountInfo, setOpenAccountInfo] = useState(true)

  return (
    <div className="bg-background border border-border rounded-xl overflow-hidden shadow-none">
      <button
        type="button"
        onClick={() => {
          setOpenAccountInfo(!openAccountInfo)
        }}
        className="w-full px-6 py-4 flex items-center justify-between bg-muted/50 border-b border-border text-left font-semibold text-sm text-foreground"
      >
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            {openAccountInfo ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
          <h2 className="font-semibold text-foreground">
            {t("employees:directoryWizard.wizard.job.accountInfoTitle")}
          </h2>
        </div>
      </button>

      {openAccountInfo && (
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                {t("employees:directoryWizard.wizard.job.usernameLabel")}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                placeholder={t("employees:directoryWizard.wizard.job.usernamePlaceholder")}
                value={formData.username}
                onChange={(e) => {
                  updateField("username", e.target.value)
                }}
                disabled={formData.autoGenUsername}
                className="rounded-full bg-muted/30"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                {t("employees:directoryWizard.wizard.job.passwordLabel")}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => {
                  updateField("password", e.target.value)
                }}
                disabled={formData.autoGenPassword}
                className="rounded-full bg-muted/30"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                {t("employees:directoryWizard.wizard.job.roleGroupLabel")}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.role}
                onValueChange={(val) => {
                  updateField("role", val)
                }}
              >
                <SelectTrigger className="rounded-full">
                  <SelectValue
                    placeholder={t("employees:directoryWizard.wizard.job.roleGroupPlaceholder")}
                  />
                </SelectTrigger>
                <SelectContent>
                  {roles.length > 0 ? (
                    roles.map((r) => (
                      <SelectItem key={r.id} value={r.name}>
                        {r.name}
                      </SelectItem>
                    ))
                  ) : (
                    <>
                      <SelectItem value="employee">
                        {t("employees:directoryWizard.wizard.job.fallbackRoles.employee")}
                      </SelectItem>
                      <SelectItem value="hr_manager">
                        {t("employees:directoryWizard.wizard.job.fallbackRoles.hrManager")}
                      </SelectItem>
                      <SelectItem value="admin">
                        {t("employees:directoryWizard.wizard.job.fallbackRoles.admin")}
                      </SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoGenUsername"
                checked={formData.autoGenUsername}
                onChange={(e) => {
                  updateField("autoGenUsername", e.target.checked)
                }}
                className="size-4  rounded border-border text-primary focus:ring-primary cursor-pointer"
              />
              <Label
                htmlFor="autoGenUsername"
                className="text-xs font-medium text-foreground cursor-pointer"
              >
                {t("employees:directoryWizard.wizard.job.autoGenUsernameLabel")}
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoGenPassword"
                checked={formData.autoGenPassword}
                onChange={(e) => {
                  updateField("autoGenPassword", e.target.checked)
                }}
                className="size-4  rounded border-border text-primary focus:ring-primary cursor-pointer"
              />
              <Label
                htmlFor="autoGenPassword"
                className="text-xs font-medium text-foreground cursor-pointer"
              >
                {t("employees:directoryWizard.wizard.job.autoGenPasswordLabel")}
              </Label>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
