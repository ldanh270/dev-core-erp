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
import { useRoles } from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { getJobFieldError } from "@/lib/employee-form-validation"
import { cn } from "@/lib/utils"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"
import type { IRole } from "@/types/security.types"

import { useState } from "react"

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
    </div>
  )
}

function JobInfoSection({
  formData,
  updateField,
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
            <Input
              placeholder={t("employees:directoryWizard.wizard.job.positionPlaceholder")}
              value={formData.positionId}
              onChange={(e) => {
                updateField("positionId", e.target.value)
              }}
              onBlur={() => {
                handleBlur("positionId")
              }}
              className={cn(
                "rounded-full",
                (touchedFields.positionId || hasAttemptedSubmit) &&
                  positionError &&
                  "border-destructive ring-1 ring-destructive",
              )}
              required
            />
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
              {t("employees:directoryWizard.wizard.job.workScheduleLabel")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.workScheduleType}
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
                <SelectItem value="full_time">
                  {t("employees:directoryWizard.wizard.job.workSchedules.fullTime")}
                </SelectItem>
                <SelectItem value="part_time">
                  {t("employees:directoryWizard.wizard.job.workSchedules.partTime")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label className="text-xs font-medium">
              {t("employees:directoryWizard.wizard.job.directManagerLabel")}
            </Label>
            <Input
              placeholder={t("employees:directoryWizard.wizard.job.directManagerPlaceholder")}
              value={formData.managerId}
              onChange={(e) => {
                updateField("managerId", e.target.value)
              }}
              className="rounded-full"
            />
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
                      <SelectItem value="EMPLOYEE">
                        {t("employees:directoryWizard.wizard.job.fallbackRoles.employee")}
                      </SelectItem>
                      <SelectItem value="HR_MANAGER">
                        {t("employees:directoryWizard.wizard.job.fallbackRoles.hrManager")}
                      </SelectItem>
                      <SelectItem value="ADMIN">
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
