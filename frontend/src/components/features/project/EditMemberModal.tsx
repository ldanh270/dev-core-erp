import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"
import type { IProjectMember } from "@/types/project.types"
import { isPartTimeWorkSchedule } from "@/utils/employee/is-part-time-work-schedule.util"

import { EditMemberForm } from "./EditMemberForm"

/** Props for the project member edit modal. */
export interface IEditMemberModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  member: IProjectMember | null
  allEmployees: IEmployee[]
}

/**
 * Renders the dialog shell for editing an existing project member.
 * Delegates form state and submission to `EditMemberForm`.
 *
 * @param props - Dialog open state, project ID, target member, and employee lookup list.
 */
export function EditMemberModal({
  isOpen,
  onOpenChange,
  projectId,
  member,
  allEmployees,
}: IEditMemberModalProps) {
  const { t } = useLocale()
  const employee = member ? allEmployees.find((entry) => entry.id === member.employeeId) : undefined
  const isPartTime = employee ? isPartTimeWorkSchedule(employee) : false
  const formKey = member ? `${member.employeeId}-${member.roleId ?? ""}-${isOpen}` : ""
  const handleClose = () => onOpenChange(false)

  return !member ? null : (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] rounded-xl bg-background border-border p-6 shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-foreground">
            {t("project:coreDashboard.memberModal.editTitle")}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t("project:coreDashboard.memberModal.editDescription", {
              name:
                member.employee?.fullName ?? t("project:coreDashboard.memberModal.memberFallback"),
            })}
          </DialogDescription>
        </DialogHeader>

        {isOpen ? (
          <EditMemberForm
            key={formKey}
            projectId={projectId}
            member={member}
            isPartTime={isPartTime}
            onClose={handleClose}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
