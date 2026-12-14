import { Button } from "@/components/ui/button"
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
import { useEditMemberForm } from "@/hooks/project/use-edit-member-form"
import type { IProjectMember } from "@/types/project.types"

/** Props for the project member edit form. */
export interface IEditMemberFormProps {
  projectId: string
  member: IProjectMember
  isPartTime: boolean
  onClose: () => void
}

/**
 * Renders the form fields for editing a project member's hourly rate, work mode, and role.
 * UI only; state and mutation live in `useEditMemberForm`.
 *
 * @param props - Project context, member record, schedule flag, and cancel callback.
 */
export function EditMemberForm({ projectId, member, isPartTime, onClose }: IEditMemberFormProps) {
  const {
    roles,
    hourlyRate,
    setHourlyRate,
    workMode,
    setWorkMode,
    roleId,
    setRoleId,
    memberError,
    isPending,
    handleSubmit,
  } = useEditMemberForm({ projectId, member, isPartTime, onClose })

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-3">
      {memberError ? (
        <div className="rounded-full bg-destructive/10 px-4 py-2 text-xs text-destructive font-medium border border-destructive/20">
          {memberError}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="editHourlyRate" className="text-xs font-semibold text-muted-foreground">
          Lương theo giờ (VND){isPartTime ? " *" : ""}
        </Label>
        <Input
          id="editHourlyRate"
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
        <Label htmlFor="editWorkMode" className="text-xs font-semibold text-muted-foreground">
          Chế độ làm việc
        </Label>
        <Select value={workMode} onValueChange={setWorkMode}>
          <SelectTrigger
            id="editWorkMode"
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
        <Label htmlFor="editRole" className="text-xs font-semibold text-muted-foreground">
          Vai trò trong dự án
        </Label>
        <Select value={roleId} onValueChange={setRoleId}>
          <SelectTrigger
            id="editRole"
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
          onClick={onClose}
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
          {isPending ? "Đang lưu..." : "Lưu thay đổi"}
        </Button>
      </div>
    </form>
  )
}
