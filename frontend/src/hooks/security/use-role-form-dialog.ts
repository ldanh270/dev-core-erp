import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IRole } from "@/types/security.types"

import { useEffect, useState } from "react"

/** Submitted payload contract for creating or updating a security role. */
export interface IRoleFormValues {
  name: string
  description: string
  isDefault: boolean
}

/** Input options for `useRoleFormDialog`. */
export interface IUseRoleFormDialogOptions {
  open: boolean
  mode: "create" | "edit"
  role?: IRole | null
  onSubmit: (data: IRoleFormValues) => Promise<void>
}

/**
 * Manages controlled form fields, open-state synchronization, and validation
 * for the create/edit role modal dialog.
 *
 * @param options - Dialog visibility, mode, optional role being edited, and submit handler.
 * @returns Controlled field values, setters, derived flags, and form submit handler.
 */
export function useRoleFormDialog({ open, mode, role, onSubmit }: IUseRoleFormDialogOptions) {
  const { t } = useLocale()
  const [roleName, setRoleName] = useState("")
  const [roleDesc, setRoleDesc] = useState("")
  const [isDefault, setIsDefault] = useState(false)

  const isEdit = mode === "edit"
  const isNameDisabled = isEdit && role?.name === "admin"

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

  return {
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
  }
}
