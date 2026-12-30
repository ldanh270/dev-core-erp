import { AppDrawer } from "@/components/common"
import { EmployeeEditAccountSection } from "@/components/features/employees/EmployeeEditAccountSection"
import { EmployeeEditBasicInfoSection } from "@/components/features/employees/EmployeeEditBasicInfoSection"
import { EmployeeJobFieldsSection } from "@/components/features/employees/EmployeeJobFieldsSection"
import { EmployeeWeeklyScheduleSection } from "@/components/features/employees/EmployeeWeeklyScheduleSection"
import { Button } from "@/components/ui/button"
import { useEmployeeEditDrawer } from "@/hooks/employees/use-employee-edit-drawer"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

/** Props contract for `EmployeeEditDrawer`. */
export interface IEmployeeEditDrawerProps {
  isOpen: boolean
  onClose: () => void
  employee: IEmployee | null
}

/**
 * Renders the slide-out drawer for editing an employee's account, profile, job fields, and weekly schedule.
 * UI only; form state, role syncing, and save orchestration live in `useEmployeeEditDrawer`.
 *
 * @param props - Drawer visibility controls and target employee record (`IEmployeeEditDrawerProps`).
 */
export function EmployeeEditDrawer({ isOpen, onClose, employee }: IEmployeeEditDrawerProps) {
  const { t } = useLocale()
  const {
    register,
    watch,
    setValue,
    errors,
    positions,
    weeklySchedule,
    allRoles,
    employeeRoles,
    selectedRoleIds,
    handleRoleSelectionChange,
    onSubmit,
    isPending,
    isWeeklyScheduleHidden,
  } = useEmployeeEditDrawer({ employee, isOpen, onClose })

  if (!employee) return null

  return (
    <AppDrawer isOpen={isOpen} onClose={onClose}>
      <div className="flex flex-col h-full">
        <div className="px-10 pt-14 pb-8 bg-muted/20 border-b border-border">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            {t("employees:directoryWizard.editDrawer.title")}
          </h2>
          <p className="text-[13px] text-muted-foreground mt-1.5">
            {t("employees:directoryWizard.editDrawer.description", { name: employee.fullName })}
          </p>
        </div>

        <div className="p-10 flex-1 overflow-y-auto">
          <form id="edit-employee-form" onSubmit={onSubmit} className="space-y-8">
            <EmployeeEditAccountSection
              register={register}
              errors={errors}
              selectedRoleIds={selectedRoleIds}
              employeeRoles={employeeRoles}
              allRoles={allRoles}
              onRoleSelectionChange={handleRoleSelectionChange}
            />

            <EmployeeEditBasicInfoSection
              register={register}
              errors={errors}
              watch={watch}
              setValue={setValue}
            />

            <EmployeeJobFieldsSection
              errors={errors}
              watch={watch}
              setValue={setValue}
              positions={positions}
              currentEmployeeId={employee.id}
              isEdit
            />

            <EmployeeWeeklyScheduleSection
              section={weeklySchedule}
              hidden={isWeeklyScheduleHidden}
            />
          </form>
        </div>

        <div className="p-6 bg-muted/20 border-t border-border flex items-center justify-end gap-3 shrink-0">
          <Button variant="outline" onClick={onClose} type="button">
            {t("employees:directoryWizard.editDrawer.cancel")}
          </Button>
          <Button type="submit" form="edit-employee-form" disabled={isPending}>
            {isPending
              ? t("employees:directoryWizard.editDrawer.saving")
              : t("employees:directoryWizard.editDrawer.saveChanges")}
          </Button>
        </div>
      </div>
    </AppDrawer>
  )
}
