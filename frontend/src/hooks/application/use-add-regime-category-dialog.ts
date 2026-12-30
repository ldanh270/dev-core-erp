import { useRegimeCategories } from "@/hooks/attendance/use-regime-categories"
import { useLocale } from "@/hooks/use-locale"
import type { IRegimeCategory } from "@/lib/api/regime-category.api"
import { toast } from "@/lib/toast"

import { useState } from "react"

/** Input options for `useAddRegimeCategoryDialog`. */
export interface IUseAddRegimeCategoryDialogOptions {
  onOpenChange: (open: boolean) => void
  onCreated?: (category: IRegimeCategory) => void
}

/**
 * Manages controlled form inputs, validation toasts, and creation mutation for
 * adding a custom attendance regime category.
 *
 * @param options - Dialog visibility setter and optional post-create callback.
 * @returns Translation helper, controlled inputs, creation status, and save handler.
 */
export function useAddRegimeCategoryDialog({
  onOpenChange,
  onCreated,
}: IUseAddRegimeCategoryDialogOptions) {
  const { t } = useLocale()
  const [name, setName] = useState("")
  const [maxLateMinutes, setMaxLateMinutes] = useState<string>("")
  const [maxEarlyMinutes, setMaxEarlyMinutes] = useState<string>("")

  const { createCategory, isCreating } = useRegimeCategories()

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error(t("application:dialogs.addRegimeCategory.validationNameRequired"))
      return
    }
    if (!maxLateMinutes) {
      toast.error(t("application:dialogs.addRegimeCategory.validationMaxLateRequired"))
      return
    }
    if (!maxEarlyMinutes) {
      toast.error(t("application:dialogs.addRegimeCategory.validationMaxEarlyRequired"))
      return
    }

    try {
      const category = await createCategory({
        name: name.trim(),
        maxLateMinutes: Number(maxLateMinutes),
        maxEarlyMinutes: Number(maxEarlyMinutes),
      })
      toast.success(t("application:dialogs.addRegimeCategory.createSuccess"))
      onOpenChange(false)
      setName("")
      setMaxLateMinutes("")
      setMaxEarlyMinutes("")
      onCreated?.(category)
    } catch {
      toast.error(t("application:dialogs.addRegimeCategory.createFailed"))
    }
  }

  return {
    t,
    name,
    setName,
    maxLateMinutes,
    setMaxLateMinutes,
    maxEarlyMinutes,
    setMaxEarlyMinutes,
    isCreating,
    handleSave,
  }
}
