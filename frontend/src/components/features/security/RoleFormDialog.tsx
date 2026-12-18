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
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type { IRole } from "@/types/security.types"

import { useEffect, useState } from "react"

/**
 * Props for RoleFormDialog component.
 */
export interface IRoleFormDialogProps {
  open: boolean
  mode: "create" | "edit"
  role?: IRole | null
  onOpenChange: (open: boolean) => void
  onSubmit: (data: { name: string; description: string; isDefault: boolean }) => Promise<void>
  isPending: boolean
}

/**
 * Modal dialog for creating a new custom role or editing an existing role's metadata.
 */
export function RoleFormDialog({
  open,
  mode,
  role,
  onOpenChange,
  onSubmit,
  isPending,
}: IRoleFormDialogProps) {
  const { t } = useLocale()
  const [roleName, setRoleName] = useState("")
  const [roleDesc, setRoleDesc] = useState("")
  const [isDefault, setIsDefault] = useState(false)

  const isEdit = mode === "edit"

  useEffect(() => {
    if (open) {
      if (isEdit && role) {
        setRoleName(role.name)
        setRoleDesc(role.description || "")
        setIsDefault(role.isDefault)
      } else {
        setRoleName("")
        setRoleDesc("")
        setIsDefault(false)
      }
    }
  }, [open, isEdit, role])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!roleName.trim()) {
      toast.error(t("security:accessLogs.roles.form.validationNameRequired"))
      return
    }
    await onSubmit({
      name: roleName,
      description: roleDesc,
      isDefault,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-xl">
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
                disabled={isEdit && role?.name === "admin"}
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
                className="text-xs min-h-[80px] rounded-xl"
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
                className="size-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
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
