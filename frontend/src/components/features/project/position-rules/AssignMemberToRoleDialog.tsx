import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SELECT_NONE_VALUE } from "@/hooks/project/use-project-position-rules"
import { useLocale } from "@/hooks/use-locale"
import type { IProjectRole } from "@/types/project-role.types"
import type { IProjectMember } from "@/types/project.types"

import type React from "react"

/** Props contract for `AssignMemberToRoleDialog`. */
export interface IAssignMemberToRoleDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  targetRole: IProjectRole | null
  selectedEmpId: string
  onSelectedEmpIdChange: (id: string) => void
  addMemberError: string | null
  isSubmitting: boolean
  members: IProjectMember[]
  teamLeaderId?: string | null
  onSubmit: (e: React.FormEvent) => void
}

/**
 * Modal dialog allowing project leads to assign an existing project member into a target project role.
 */
export function AssignMemberToRoleDialog({
  isOpen,
  onOpenChange,
  targetRole,
  selectedEmpId,
  onSelectedEmpIdChange,
  addMemberError,
  isSubmitting,
  members,
  teamLeaderId,
  onSubmit,
}: IAssignMemberToRoleDialogProps) {
  const { t } = useLocale()

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-xl bg-background border-border p-6 shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-foreground">
            {t("project:coreDashboard.positionRules.assignDialogTitle", {
              name: targetRole?.name ?? "",
            })}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t("project:coreDashboard.positionRules.assignDialogDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-3">
          {addMemberError && (
            <div className="rounded-full bg-destructive/10 px-4 py-2 text-xs text-destructive font-medium border border-destructive/20">
              {addMemberError}
            </div>
          )}

          <div className="space-y-1.5">
            <Label
              htmlFor="directMemberEmp"
              className="text-xs font-semibold text-muted-foreground"
            >
              {t("project:coreDashboard.positionRules.selectMemberLabel")}
            </Label>
            <Select value={selectedEmpId} onValueChange={onSelectedEmpIdChange}>
              <SelectTrigger
                id="directMemberEmp"
                className="w-full h-10 border-border rounded-full px-4 bg-background"
              >
                <SelectValue
                  placeholder={t("project:coreDashboard.positionRules.selectMemberPlaceholder")}
                />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border bg-popover">
                <SelectItem value={SELECT_NONE_VALUE} className="rounded-lg">
                  {t("project:coreDashboard.positionRules.selectMemberPlaceholder")}
                </SelectItem>
                {members
                  .filter((m) => m.employeeId !== teamLeaderId && m.roleId !== targetRole?.id)
                  .map((m) => (
                    <SelectItem key={m.employeeId} value={m.employeeId} className="rounded-lg">
                      {t("project:coreDashboard.positionRules.currentRoleOption", {
                        name:
                          m.employee?.fullName ||
                          t("project:coreDashboard.positionRules.unknownMember"),
                        role:
                          m.role?.name || t("project:coreDashboard.positionRules.unassignedRole"),
                      })}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="border-t border-border/40 pt-4 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false)
              }}
              className="rounded-full text-xs h-9"
              disabled={isSubmitting}
            >
              {t("common:actions.cancel")}
            </Button>
            <Button
              type="submit"
              className="rounded-full text-xs h-9 bg-primary text-primary-foreground hover:bg-primary/95"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? t("project:coreDashboard.positionRules.assigningButton")
                : t("common:actions.confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
