import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  PROJECT_MEMBER_WORK_MODES,
  getProjectMemberWorkModeLabel,
} from "@/config/entities/project.config"
import { ADD_MEMBER_NONE_VALUE, useAddMemberModal } from "@/hooks/project/use-add-member-modal"
import type { IEmployee } from "@/types/employee.types"
import type { IProjectMember } from "@/types/project.types"

/** Props for the add-project-member dialog. */
export interface IAddMemberModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  members: IProjectMember[]
  allEmployees: IEmployee[]
  teamLeaderId?: string | null
}

/**
 * Renders the dialog for adding an employee to a project. UI only; form state and submission live in `useAddMemberModal`.
 *
 * @param props - Dialog open state, project ID, and employee/member lists.
 */
export function AddMemberModal({
  isOpen,
  onOpenChange,
  projectId,
  members,
  allEmployees,
  teamLeaderId,
}: IAddMemberModalProps) {
  const {
    roles,
    availableEmployees,
    memberEmployeeId,
    setMemberEmployeeId,
    hourlyRate,
    setHourlyRate,
    workMode,
    setWorkMode,
    roleId,
    setRoleId,
    isPartTime,
    memberError,
    isPending,
    handleClose,
    handleDialogOpenChange,
    handleSubmit,
  } = useAddMemberModal({
    projectId,
    members,
    allEmployees,
    teamLeaderId,
    onOpenChange,
  })

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="sm:max-w-[450px] rounded-xl bg-background border-border p-6 shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-foreground">
            Thêm thành viên dự án
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Chọn nhân viên, mức lương/giờ (bắt buộc với part-time) và chế độ làm việc.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-3">
          {memberError && (
            <div className="rounded-full bg-destructive/10 px-4 py-2 text-xs text-destructive font-medium border border-destructive/20">
              {memberError}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="memberEmp" className="text-xs font-semibold text-muted-foreground">
              Chọn nhân sự
            </Label>
            <Select value={memberEmployeeId} onValueChange={setMemberEmployeeId}>
              <SelectTrigger
                id="memberEmp"
                className="w-full h-10 border-border rounded-full px-4 bg-background"
              >
                <SelectValue placeholder="Chọn nhân sự" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border bg-popover">
                <SelectItem value={ADD_MEMBER_NONE_VALUE} className="rounded-lg">
                  Chọn nhân viên
                </SelectItem>
                {availableEmployees.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id} className="rounded-lg">
                    {emp.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hourlyRate" className="text-xs font-semibold text-muted-foreground">
              Lương theo giờ (VND){isPartTime ? " *" : ""}
            </Label>
            <Input
              id="hourlyRate"
              type="number"
              min="0"
              step="1000"
              value={hourlyRate}
              onChange={(event) => setHourlyRate(event.target.value)}
              placeholder="VD: 50000"
              className="h-10 rounded-full"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="workMode" className="text-xs font-semibold text-muted-foreground">
              Chế độ làm việc
            </Label>
            <Select value={workMode} onValueChange={setWorkMode}>
              <SelectTrigger
                id="workMode"
                className="w-full h-10 border-border rounded-full px-4 bg-background"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border bg-popover">
                {PROJECT_MEMBER_WORK_MODES.map((mode) => (
                  <SelectItem key={mode} value={mode} className="rounded-lg">
                    {getProjectMemberWorkModeLabel(mode)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="role" className="text-xs font-semibold text-muted-foreground">
              Vai trò trong dự án
            </Label>
            <Select value={roleId} onValueChange={setRoleId}>
              <SelectTrigger
                id="role"
                className="w-full h-10 border-border rounded-full px-4 bg-background"
              >
                <SelectValue placeholder="Chọn vai trò" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border bg-popover">
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id} className="rounded-lg">
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="h-10 rounded-full px-5 text-sm"
              disabled={isPending}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              className="h-10 rounded-full px-5 text-sm bg-primary text-primary-foreground hover:bg-primary/95"
              disabled={isPending}
            >
              {isPending ? "Đang thêm..." : "Thêm thành viên"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
