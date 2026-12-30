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
import { Textarea } from "@/components/ui/textarea"
import { TYPOGRAPHY } from "@/config/typography.config"
import { type IRoleFormValues, useRoleFormDialog } from "@/hooks/security/use-role-form-dialog"
import { cn } from "@/lib/utils"
import type { IRole } from "@/types/security.types"

/** Props contract for `RoleFormDialog`. */
export interface IRoleFormDialogProps {
  open: boolean
  mode: "create" | "edit"
  role?: IRole | null
  onOpenChange: (open: boolean) => void
  onSubmit: (data: IRoleFormValues) => Promise<void>
  isPending: boolean
}

/**
 * Renders the modal form for creating a custom security role or editing role metadata.
 * UI only; form state, validation, and synchronization live in `useRoleFormDialog`.
 *
 * @param props - Dialog visibility, mode, initial role entity, and submission handlers (`IRoleFormDialogProps`).
 */
export function RoleFormDialog({
  open,
  mode,
  role,
  onOpenChange,
  onSubmit,
  isPending,
}: IRoleFormDialogProps) {
  const {
    t,
    isEdit,
    isNameDisabled,
    roleName,
    setRoleName,
    roleDesc,
    setRoleDesc,
    isDefault,
    setIsDefault,
    handleSubmit,
  } = useRoleFormDialog({ open, mode, role, onSubmit })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-106.25 rounded-xl">
        <form
          onSubmit={(e) => {
            void handleSubmit(e)
          }}
        >
          <DialogHeader>
            <DialogTitle className={cn(TYPOGRAPHY.MODAL_TITLE)}>
              {isEdit
                ? t("security:accessLogs.roles.form.editTitle")
                : t("security:accessLogs.roles.form.createTitle")}
            </DialogTitle>
            <DialogDescription className={cn(TYPOGRAPHY.MODAL_DESCRIPTION)}>
              {isEdit
                ? t("security:accessLogs.roles.form.editDescription")
                : t("security:accessLogs.roles.form.createDescription")}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="role-form-name" className={cn(TYPOGRAPHY.FORM_LABEL)}>
                {isEdit
                  ? t("security:accessLogs.roles.form.nameLabelEdit")
                  : t("security:accessLogs.roles.form.nameLabelCreate")}
              </Label>
              <Input
                id="role-form-name"
                placeholder={
                  isEdit ? undefined : t("security:accessLogs.roles.form.namePlaceholder")
                }
                value={roleName}
                onChange={(e) => {
                  setRoleName(e.target.value)
                }}
                className="rounded-full text-xs"
                required
                disabled={isNameDisabled}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="role-form-desc" className={cn(TYPOGRAPHY.FORM_LABEL)}>
                {t("security:accessLogs.roles.form.descriptionLabel")}
              </Label>
              <Textarea
                id="role-form-desc"
                placeholder={t("security:accessLogs.roles.form.descriptionPlaceholder")}
                value={roleDesc}
                onChange={(e) => {
                  setRoleDesc(e.target.value)
                }}
                className="text-xs min-h-20 rounded-xl"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="role-form-is-default"
                checked={isDefault}
                onChange={(e) => {
                  setIsDefault(e.target.checked)
                }}
                className="size-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
              />
              <Label
                htmlFor="role-form-is-default"
                className="text-xs font-medium text-foreground cursor-pointer select-none"
              >
                {t("security:accessLogs.roles.form.isDefaultLabel")}
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false)
              }}
              className="rounded-full text-xs font-semibold"
            >
              {t("security:accessLogs.common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="rounded-full text-xs font-semibold"
            >
              {isPending
                ? isEdit
                  ? t("security:accessLogs.common.saving")
                  : t("security:accessLogs.common.creating")
                : isEdit
                  ? t("security:accessLogs.common.saveChanges")
                  : t("security:accessLogs.roles.form.submitCreate")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
