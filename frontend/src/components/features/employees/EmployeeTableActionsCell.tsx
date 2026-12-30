import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EMPLOYEE_STATUS } from "@/config/entities/employee.config"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

import { Edit, MoreHorizontal, RotateCcw, Trash2, Unlock } from "lucide-react"

/** Props for the employee directory table row action menu cell. */
export interface IEmployeeTableActionsCellProps {
  employee: IEmployee
  isAdminOrManager: boolean
  onDelete: (id: string) => void
  onReinstate: (id: string) => void
  onUnlock: (id: string) => void
  onEdit: (employee: IEmployee) => void
}

/** Renders per-row view, edit, and status action triggers in the employee master table. */
export function EmployeeTableActionsCell({
  employee,
  isAdminOrManager,
  onDelete,
  onReinstate,
  onUnlock,
  onEdit,
}: IEmployeeTableActionsCellProps) {
  const { t } = useLocale()
  const isLocked = employee.lockedUntil && new Date(employee.lockedUntil) > new Date()

  return (
    <div className="flex justify-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full text-muted-foreground hover:text-foreground"
            aria-label={t("employees:directoryWizard.list.actions.openMenuAria")}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 rounded-xl">
          {isAdminOrManager && (
            <>
              {isLocked && (
                <>
                  <DropdownMenuItem
                    onClick={() => {
                      onUnlock(employee.id)
                    }}
                    className="cursor-pointer gap-2 text-amber-600 focus:text-amber-700 focus:bg-amber-50 dark:text-amber-400 dark:focus:text-amber-300 dark:focus:bg-amber-950/30"
                  >
                    <Unlock className="size-3.5" />
                    {t("employees:directoryWizard.list.actions.unlockAccount")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}

              {employee.status !== EMPLOYEE_STATUS.TERMINATED && (
                <>
                  <DropdownMenuItem
                    onClick={() => {
                      onEdit(employee)
                    }}
                    className="cursor-pointer gap-2"
                  >
                    <Edit className="size-3.5 text-blue-500" />
                    {t("employees:directoryWizard.list.actions.editInfo")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => {
                      onDelete(employee.id)
                    }}
                    className="cursor-pointer gap-2"
                  >
                    <Trash2 className="size-3.5" />
                    {t("employees:directoryWizard.list.actions.terminate")}
                  </DropdownMenuItem>
                </>
              )}

              {employee.status === EMPLOYEE_STATUS.TERMINATED && (
                <DropdownMenuItem
                  onClick={() => {
                    onReinstate(employee.id)
                  }}
                  className="cursor-pointer gap-2 text-emerald-600 focus:text-emerald-700 focus:bg-emerald-50 dark:text-emerald-400 dark:focus:text-emerald-300 dark:focus:bg-emerald-950/30"
                >
                  <RotateCcw className="size-3.5" />
                  {t("employees:directoryWizard.list.actions.reinstate")}
                </DropdownMenuItem>
              )}
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
