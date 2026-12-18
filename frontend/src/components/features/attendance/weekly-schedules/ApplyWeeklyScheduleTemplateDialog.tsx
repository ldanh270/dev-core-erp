import { DatePicker } from "@/components/common"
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
import { Switch } from "@/components/ui/switch"
import { WORK_SCHEDULE_TYPE } from "@/config/entities/employee.config"
import { useApplyWeeklyScheduleTemplate } from "@/hooks/attendance/use-weekly-schedule-templates"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IWeeklyScheduleTemplate } from "@/types/attendance.types"
import type { IEmployee } from "@/types/employee.types"

import { useMemo, useState } from "react"

import { CalendarCheck, Search } from "lucide-react"

function todayInputValue(): string {
  return new Date().toISOString().slice(0, 10)
}

function WeeklyScheduleEmployeePicker({
  search,
  onSearchChange,
  employees,
  isLoading,
  selectedIds,
  allVisibleSelected,
  onToggleVisible,
  onToggleOne,
}: {
  search: string
  onSearchChange: (value: string) => void
  employees: IEmployee[]
  isLoading: boolean
  selectedIds: string[]
  allVisibleSelected: boolean
  onToggleVisible: () => void
  onToggleOne: (id: string) => void
}) {
  const { t } = useLocale()

  return (
    <div className="grid gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4  -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => {
            onSearchChange(event.target.value)
          }}
          placeholder={t("attendance:holidaysShifts.weeklySchedules.applyDialog.searchPlaceholder")}
          className="rounded-full pl-9"
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={onToggleVisible}
          className="rounded-full text-primary hover:underline"
        >
          {allVisibleSelected
            ? t("attendance:holidaysShifts.weeklySchedules.applyDialog.deselectVisible")
            : t("attendance:holidaysShifts.weeklySchedules.applyDialog.selectVisible")}
        </button>
        <span className="text-muted-foreground">
          {t("attendance:holidaysShifts.weeklySchedules.applyDialog.selectedCount", {
            count: selectedIds.length,
          })}
        </span>
      </div>

      <div className="h-64 overflow-auto rounded-xl border border-border">
        <div className="divide-y divide-border">
          {employees.map((employee) => (
            <label
              key={employee.id}
              className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-muted/40"
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(employee.id)}
                onChange={() => {
                  onToggleOne(employee.id)
                }}
                className="size-4  rounded border-border accent-primary"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{employee.fullName}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {employee.position ??
                    t("attendance:holidaysShifts.weeklySchedules.applyDialog.noPosition")}{" "}
                  · {employee.email}
                </span>
              </span>
            </label>
          ))}
          {!isLoading && employees.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              {t("attendance:holidaysShifts.weeklySchedules.applyDialog.emptyEmployees")}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

interface IApplyWeeklyScheduleTemplateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  template: IWeeklyScheduleTemplate | null
}

export function ApplyWeeklyScheduleTemplateDialog({
  open,
  onOpenChange,
  template,
}: IApplyWeeklyScheduleTemplateDialogProps) {
  const { t } = useLocale()
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [search, setSearch] = useState("")
  const [validFrom, setValidFrom] = useState(todayInputValue)
  const [validTo, setValidTo] = useState("")
  const [generateShifts, setGenerateShifts] = useState(true)
  const applyMutation = useApplyWeeklyScheduleTemplate()

  const { data, isLoading } = useEmployees({
    limit: 100,
    status: "ACTIVE",
    workSchedule: WORK_SCHEDULE_TYPE.FULL_TIME,
  })

  const employees = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const rows = data?.data ?? []
    if (!keyword) return rows
    return rows.filter((employee) =>
      [employee.fullName, employee.email, employee.position ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    )
  }, [data?.data, search])

  const visibleIds = employees.map((employee) => employee.id)
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id))

  const toggleOne = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const toggleVisible = () => {
    setSelectedIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...current, ...visibleIds])),
    )
  }

  const handleSubmit = () => {
    if (!template) return
    const selectedCount = selectedIds.length
    applyMutation.mutate(
      {
        templateId: template.id,
        employeeIds: selectedIds,
        validFrom,
        validTo: validTo || null,
        generateShifts,
      },
      {
        onSuccess: () => {
          toast.success(
            t(
              selectedCount === 1
                ? "attendance:holidaysShifts.weeklySchedules.applyDialog.applySuccessOne"
                : "attendance:holidaysShifts.weeklySchedules.applyDialog.applySuccessOther",
              { count: selectedCount },
            ),
          )
          onOpenChange(false)
          setSelectedIds([])
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <CalendarCheck className="size-4  text-primary" />
            {t("attendance:holidaysShifts.weeklySchedules.applyDialog.title")}
          </DialogTitle>
          <DialogDescription>
            {t("attendance:holidaysShifts.weeklySchedules.applyDialog.description", {
              name:
                template?.name ??
                t("attendance:holidaysShifts.weeklySchedules.applyDialog.defaultTemplateName"),
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="template-valid-from">
                {t("attendance:holidaysShifts.weeklySchedules.applyDialog.validFromLabel")}
              </Label>
              <DatePicker
                id="template-valid-from"
                value={validFrom || null}
                onChange={(val) => {
                  setValidFrom(val || "")
                }}
                placeholder={t(
                  "attendance:holidaysShifts.weeklySchedules.applyDialog.validFromPlaceholder",
                )}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="template-valid-to">
                {t("attendance:holidaysShifts.weeklySchedules.applyDialog.validToLabel")}
              </Label>
              <DatePicker
                id="template-valid-to"
                value={validTo || null}
                minDate={validFrom}
                onChange={(val) => {
                  setValidTo(val || "")
                }}
                placeholder={t(
                  "attendance:holidaysShifts.weeklySchedules.applyDialog.validToPlaceholder",
                )}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border p-4">
            <div>
              <Label>
                {t("attendance:holidaysShifts.weeklySchedules.applyDialog.generateShiftsLabel")}
              </Label>
              <p className="text-xs text-muted-foreground">
                {t(
                  "attendance:holidaysShifts.weeklySchedules.applyDialog.generateShiftsDescription",
                )}
              </p>
            </div>
            <Switch checked={generateShifts} onCheckedChange={setGenerateShifts} />
          </div>

          <WeeklyScheduleEmployeePicker
            search={search}
            onSearchChange={setSearch}
            employees={employees}
            isLoading={isLoading}
            selectedIds={selectedIds}
            allVisibleSelected={allVisibleSelected}
            onToggleVisible={toggleVisible}
            onToggleOne={toggleOne}
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => {
              onOpenChange(false)
            }}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            className="rounded-full"
            onClick={handleSubmit}
            disabled={
              !template || !validFrom || selectedIds.length === 0 || applyMutation.isPending
            }
          >
            {applyMutation.isPending
              ? t("attendance:holidaysShifts.weeklySchedules.applyDialog.applying")
              : t("actions.apply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
