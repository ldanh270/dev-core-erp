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
import { useLocale } from "@/hooks/use-locale"

import type React from "react"

/** Props contract for `ProjectRoleFormDialog`. */
export interface IProjectRoleFormDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  editingId: string | null
  roleName: string
  roleCode: string
  setRoleCode: (code: string) => void
  onNameChange: (name: string) => void
  onSubmit: (e: React.FormEvent) => void
}

/**
 * Modal dialog for creating or renaming a custom project role inside `ProjectPositionRules`.
 */
export function ProjectRoleFormDialog({
  isOpen,
  onOpenChange,
  editingId,
  roleName,
  roleCode,
  setRoleCode,
  onNameChange,
  onSubmit,
}: IProjectRoleFormDialogProps) {
  const { t } = useLocale()

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            {editingId
              ? t("project:coreDashboard.positionRules.roleDialogEditTitle")
              : t("project:coreDashboard.positionRules.roleDialogCreateTitle")}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {t("project:coreDashboard.positionRules.roleDialogDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-6 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="role_name" className="text-xs font-bold">
              {t("project:coreDashboard.positionRules.roleNameLabel")}
            </Label>
            <Input
              id="role_name"
              value={roleName}
              onChange={(e) => {
                onNameChange(e.target.value)
              }}
              placeholder={t("project:coreDashboard.positionRules.roleNamePlaceholder")}
              className="rounded-full h-10 text-sm"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="role_code" className="text-xs font-bold">
              {t("project:coreDashboard.positionRules.roleCodeLabel")}
            </Label>
            <Input
              id="role_code"
              value={roleCode}
              onChange={(e) => {
                setRoleCode(e.target.value)
              }}
              placeholder={t("project:coreDashboard.positionRules.roleCodePlaceholder")}
              className="rounded-full h-10 text-sm font-mono"
              disabled
              required
            />
          </div>

          <DialogFooter className="border-t border-border/40 pt-4 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false)
              }}
              className="rounded-full text-xs h-9"
            >
              {t("common:actions.cancel")}
            </Button>
            <Button
              type="submit"
              className="rounded-full text-xs h-9 bg-primary text-primary-foreground hover:bg-primary/95"
            >
              {editingId
                ? t("project:coreDashboard.positionRules.roleDialogUpdateButton")
                : t("project:coreDashboard.positionRules.roleDialogCreateButton")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
