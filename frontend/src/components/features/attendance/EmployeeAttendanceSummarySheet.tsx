import { AttendanceSummaryContent } from "@/components/features/attendance/AttendanceSummaryContent"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useLocale } from "@/hooks/use-locale"

/** Selected employee monthly attendance summary projection rendered inside the detail sheet. */
export interface ISelectedEmployeeSummary {
  id: string
  fullName: string
  email?: string
}

interface IEmployeeAttendanceSummarySheetProps {
  employee: ISelectedEmployeeSummary | null
  onClose: () => void
}

/** Renders the slide-over summary sheet showing an employee monthly attendance breakdown and punch logs. */
export function EmployeeAttendanceSummarySheet({
  employee,
  onClose,
}: IEmployeeAttendanceSummarySheetProps) {
  const { t } = useLocale()

  return (
    <Sheet
      open={Boolean(employee)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="w-[95vw] max-w-[95vw]! sm:max-w-300! overflow-y-auto p-6 sm:p-8">
        {employee ? (
          <>
            <SheetHeader className="mb-6 p-0  ">
              <SheetTitle className="text-2xl">
                {t("attendance:recordsSummary.employeeSummarySheet.title")}
              </SheetTitle>
              <p className="text-lg font-bold tracking-tight text-foreground">
                {employee.fullName}
              </p>
              {employee.email ? (
                <p className="text-sm text-muted-foreground">{employee.email}</p>
              ) : null}
              <p className="text-xs/relaxed text-muted-foreground ">
                {t("attendance:recordsSummary.employeeSummarySheet.description")}
              </p>
            </SheetHeader>

            <AttendanceSummaryContent employeeId={employee.id} />
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
