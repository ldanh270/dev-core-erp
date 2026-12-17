import { DatePicker } from "@/components/common"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"
import { useLocale } from "@/hooks/use-locale"
import { minutesToTime } from "@/lib/utils"
import type { IEmployeeShiftSummary } from "@/types/attendance.types"
import type { IEmployee } from "@/types/employee.types"

const EMPTY_SHIFT_VALUE = "__empty_shift__"
const EMPTY_EMPLOYEE_VALUE = "__empty_employee__"

/** Props accepted by `ShiftSwapApplicationFields`. */
export interface IShiftSwapApplicationFieldsProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  partnerShifts: IEmployeeShiftSummary[]
  employees: IEmployee[]
}

/** Partner date, partner shift, and colleague selectors for shift-swap applications. */
export function ShiftSwapApplicationFields({
  type,
  form,
  set,
  partnerShifts,
  employees,
}: IShiftSwapApplicationFieldsProps) {
  const { t } = useLocale()

  return type !== APPLICATION_TYPES.SHIFT_SWAP.LABEL ? null : (
    <>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          {t("application:createPage.timeSection.shiftSwap.partnerDateLabel")}
        </label>
        <DatePicker
          value={form.swapWithDate || null}
          onChange={(val) => {
            set("swapWithDate", val || "")
          }}
          placeholder={t("application:createPage.timeSection.shiftSwap.partnerDatePlaceholder")}
          size="sm"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          {t("application:createPage.timeSection.shiftSwap.partnerShiftLabel")}
        </label>
        <Select
          value={form.swapWithShiftId || EMPTY_SHIFT_VALUE}
          onValueChange={(value) => {
            set("swapWithShiftId", value === EMPTY_SHIFT_VALUE ? "" : value)
          }}
        >
          <SelectTrigger className="h-9 rounded-full bg-background px-3">
            <SelectValue
              placeholder={t(
                "application:createPage.timeSection.shiftSwap.partnerShiftPlaceholder",
              )}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EMPTY_SHIFT_VALUE}>
              {t("application:createPage.timeSection.shiftSwap.partnerShiftPlaceholder")}
            </SelectItem>
            {partnerShifts.length > 0 ? (
              partnerShifts.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.shift?.name ?? s.name} ({minutesToTime(s.shift?.startTime ?? s.startTime ?? 0)}{" "}
                  - {minutesToTime(s.shift?.endTime ?? s.endTime ?? 0)})
                </SelectItem>
              ))
            ) : form.swapWithDate && form.swapWithEmployeeId ? (
              <SelectItem disabled value="no_partner_shift">
                {t("application:createPage.timeSection.shiftSwap.noPartnerShift")}
              </SelectItem>
            ) : (
              <SelectItem disabled value="partner_shift_requires_context">
                {t("application:createPage.timeSection.shiftSwap.partnerShiftRequiresContext")}
              </SelectItem>
            )}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          {t("application:createPage.timeSection.shiftSwap.partnerEmployeeLabel")}
        </label>
        <Select
          value={form.swapWithEmployeeId || EMPTY_EMPLOYEE_VALUE}
          onValueChange={(value) => {
            set("swapWithEmployeeId", value === EMPTY_EMPLOYEE_VALUE ? "" : value)
          }}
        >
          <SelectTrigger className="h-9 rounded-full bg-background px-3">
            <SelectValue
              placeholder={t(
                "application:createPage.timeSection.shiftSwap.partnerEmployeePlaceholder",
              )}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EMPTY_EMPLOYEE_VALUE}>
              {t("application:createPage.timeSection.shiftSwap.partnerEmployeePlaceholder")}
            </SelectItem>
            {employees.map((emp) => (
              <SelectItem key={emp.id} value={emp.id}>
                {emp.fullName} ({emp.username})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  )
}
