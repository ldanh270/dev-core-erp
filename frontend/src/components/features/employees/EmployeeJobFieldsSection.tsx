import { DatePicker } from "@/components/common"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  EMPLOYEE_STATUSES,
  EMPLOYMENT_CATEGORY_TYPES,
  type IEmploymentCategoryType,
  WORK_SCHEDULE_TYPE,
  WORK_SCHEDULE_TYPES,
  WORK_SCHEDULE_TYPE_LABELS,
  getEmployeeStatusLabel,
  getEmployeeTypeLabel,
} from "@/config/entities/employee.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useLocale } from "@/hooks/use-locale"
import type { EmployeeStatus, WorkScheduleType } from "@/types/employee.types"

import type {
  FieldErrors,
  FieldValues,
  Path,
  PathValue,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form"

export interface IEmployeeJobFieldsValues {
  positionId?: string
  managerId?: string
  employeeType?: IEmploymentCategoryType | string
  status?: EmployeeStatus | string
  workScheduleType?: WorkScheduleType | string
  startDate?: string
  endDate?: string
}

interface IEmployeeJobFieldsSectionProps<
  TFieldValues extends FieldValues & IEmployeeJobFieldsValues = IEmployeeJobFieldsValues,
> {
  errors: FieldErrors<TFieldValues>
  watch: UseFormWatch<TFieldValues>
  setValue: UseFormSetValue<TFieldValues>
  positions: Array<{ id: string; name: string }>
  currentEmployeeId?: string
  isEdit?: boolean
}

/**
 * Reusable Job & Contract form section for Employee Creation and Editing.
 * Consolidates position, employee type, status, work schedule, and date pickers.
 */
export function EmployeeJobFieldsSection<
  TFieldValues extends FieldValues & IEmployeeJobFieldsValues,
>({
  errors,
  watch,
  setValue,
  positions,
  currentEmployeeId,
  isEdit = false,
}: IEmployeeJobFieldsSectionProps<TFieldValues>) {
  const { t } = useLocale()
  const { data: employeesPage } = useEmployees({
    limit: SYSTEM_CONFIG.PAGINATION.BULK_LIMIT,
    status: "ACTIVE",
  })
  const managerOptions = (employeesPage?.data ?? []).filter((emp) => emp.id !== currentEmployeeId)

  return (
    <section className={isEdit ? "" : "grid grid-cols-12 gap-8"}>
      {!isEdit ? (
        <div className="col-span-4 space-y-1">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
            {t("employees:directoryWizard.jobFields.title")}
          </h3>
          <p className="text-xs/relaxed text-muted-foreground ">
            {t("employees:directoryWizard.jobFields.description")}
          </p>
        </div>
      ) : (
        <h3 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          {t("employees:directoryWizard.jobFields.title")}
        </h3>
      )}

      <div
        className={
          isEdit
            ? "border border-border rounded-xl p-4 bg-card space-y-4"
            : "col-span-8 grid grid-cols-2 gap-5"
        }
      >
        <div className={isEdit ? "grid grid-cols-2 gap-4" : "contents"}>
          <div className="space-y-1.5">
            <Label htmlFor="positionId" className="text-[12px] text-muted-foreground font-medium">
              {t("employees:directoryWizard.jobFields.positionLabel")}
            </Label>
            <Select
              value={(watch("positionId" as Path<TFieldValues>) as string) || "none"}
              onValueChange={(val) => {
                setValue(
                  "positionId" as Path<TFieldValues>,
                  (val === "none" ? "" : val) as PathValue<TFieldValues, Path<TFieldValues>>,
                  {
                    shouldValidate: true,
                    shouldDirty: true,
                  },
                )
              }}
            >
              <SelectTrigger
                id="positionId"
                className={`h-10 bg-background ${errors.positionId ? "border-destructive" : ""}`}
              >
                <SelectValue
                  placeholder={t("employees:directoryWizard.jobFields.positionPlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">
                  {t("employees:directoryWizard.jobFields.positionPlaceholder")}
                </SelectItem>
                {positions.map((pos) => (
                  <SelectItem key={pos.id} value={pos.id}>
                    {pos.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.positionId && (
              <p className="text-xs text-destructive">{errors.positionId.message as string}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="employeeType" className="text-[12px] text-muted-foreground font-medium">
              {t("employees:directoryWizard.jobFields.employeeTypeLabel")}
            </Label>
            <Select
              value={
                (watch("employeeType" as Path<TFieldValues>) as string) ||
                EMPLOYMENT_CATEGORY_TYPES[0]
              }
              onValueChange={(val) => {
                setValue(
                  "employeeType" as Path<TFieldValues>,
                  val as PathValue<TFieldValues, Path<TFieldValues>>,
                  {
                    shouldValidate: true,
                    shouldDirty: true,
                  },
                )
              }}
            >
              <SelectTrigger id="employeeType" className="h-10 bg-background">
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
        </div>

        <div className={isEdit ? "grid grid-cols-2 gap-4" : "contents"}>
          <div className="space-y-1.5">
            <Label htmlFor="status" className="text-[12px] text-muted-foreground font-medium">
              {isEdit
                ? t("employees:directoryWizard.jobFields.statusEditLabel")
                : t("employees:directoryWizard.jobFields.statusCreateLabel")}
            </Label>
            <Select
              value={(watch("status" as Path<TFieldValues>) as string) || EMPLOYEE_STATUSES[0]}
              onValueChange={(val) => {
                setValue(
                  "status" as Path<TFieldValues>,
                  val as PathValue<TFieldValues, Path<TFieldValues>>,
                  {
                    shouldValidate: true,
                    shouldDirty: true,
                  },
                )
              }}
            >
              <SelectTrigger id="status" className="h-10 bg-background">
                <SelectValue
                  placeholder={t("employees:directoryWizard.jobFields.statusPlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                {EMPLOYEE_STATUSES.map((statusKey) => (
                  <SelectItem key={statusKey} value={statusKey}>
                    {getEmployeeStatusLabel(statusKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="workScheduleType"
              className="text-[12px] text-muted-foreground font-medium"
            >
              {t("employees:directoryWizard.jobFields.workScheduleLabel")}
            </Label>
            <Select
              value={
                (watch("workScheduleType" as Path<TFieldValues>) as string) ||
                WORK_SCHEDULE_TYPES[0]
              }
              onValueChange={(val) => {
                setValue(
                  "workScheduleType" as Path<TFieldValues>,
                  val as PathValue<TFieldValues, Path<TFieldValues>>,
                  {
                    shouldValidate: true,
                    shouldDirty: true,
                  },
                )
              }}
            >
              <SelectTrigger id="workScheduleType" className="h-10 bg-background">
                <SelectValue
                  placeholder={t("employees:directoryWizard.jobFields.workSchedulePlaceholder")}
                />
              </SelectTrigger>
              <SelectContent>
                {WORK_SCHEDULE_TYPES.map((typeKey) => (
                  <SelectItem key={typeKey} value={typeKey}>
                    {typeKey === WORK_SCHEDULE_TYPE.FULL_TIME
                      ? WORK_SCHEDULE_TYPE_LABELS.FULL_TIME
                      : WORK_SCHEDULE_TYPE_LABELS.PART_TIME}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className={isEdit ? "grid grid-cols-2 gap-4" : "col-span-2 space-y-1.5"}>
          <div className="space-y-1.5">
            <Label htmlFor="startDate" className="text-[12px] text-muted-foreground font-medium">
              {isEdit
                ? t("employees:directoryWizard.jobFields.startDateEditLabel")
                : t("employees:directoryWizard.jobFields.startDateCreateLabel")}
            </Label>
            <DatePicker
              id="startDate"
              value={(watch("startDate" as Path<TFieldValues>) as string) || null}
              onChange={(val) => {
                setValue(
                  "startDate" as Path<TFieldValues>,
                  (val || "") as PathValue<TFieldValues, Path<TFieldValues>>,
                  { shouldValidate: true, shouldDirty: true },
                )
              }}
              placeholder={t("employees:directoryWizard.jobFields.startDatePlaceholder")}
            />
            {errors.startDate && (
              <p className="text-xs text-destructive">{errors.startDate.message as string}</p>
            )}
          </div>

          {isEdit && (
            <div className="space-y-1.5">
              <Label htmlFor="endDate" className="text-[12px] text-muted-foreground">
                {t("employees:directoryWizard.jobFields.endDateLabel")}
              </Label>
              <DatePicker
                id="endDate"
                value={(watch("endDate" as Path<TFieldValues>) as string) || null}
                onChange={(val) => {
                  setValue(
                    "endDate" as Path<TFieldValues>,
                    (val || "") as PathValue<TFieldValues, Path<TFieldValues>>,
                    { shouldValidate: true, shouldDirty: true },
                  )
                }}
                placeholder={t("employees:directoryWizard.jobFields.endDatePlaceholder")}
              />
              {errors.endDate && (
                <p className="text-xs text-destructive">{errors.endDate.message as string}</p>
              )}
            </div>
          )}
        </div>

        <div className={isEdit ? "space-y-1.5" : "col-span-2 space-y-1.5"}>
          <Label htmlFor="managerId" className="text-[12px] text-muted-foreground font-medium">
            {t("employees:directoryWizard.wizard.job.directManagerLabel")}
          </Label>
          <Select
            value={(watch("managerId" as Path<TFieldValues>) as string) || "none"}
            onValueChange={(val) => {
              setValue(
                "managerId" as Path<TFieldValues>,
                (val === "none" ? "" : val) as PathValue<TFieldValues, Path<TFieldValues>>,
                { shouldValidate: true, shouldDirty: true },
              )
            }}
          >
            <SelectTrigger id="managerId" className="h-10 bg-background">
              <SelectValue
                placeholder={t("employees:directoryWizard.wizard.job.directManagerPlaceholder")}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">
                {t("employees:directoryWizard.wizard.job.directManagerPlaceholder")}
              </SelectItem>
              {managerOptions.map((emp) => (
                <SelectItem key={emp.id} value={emp.id}>
                  {emp.fullName}
                  {emp.employeeCode ? ` (${emp.employeeCode})` : ` (${emp.username})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </section>
  )
}
