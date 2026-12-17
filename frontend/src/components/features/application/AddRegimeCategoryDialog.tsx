import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useRegimeCategories } from "@/hooks/attendance/use-regime-categories"
import { useLocale } from "@/hooks/use-locale"
import type { IRegimeCategory } from "@/lib/api/regime-category.api"
import { toast } from "@/lib/toast"

import { useState } from "react"

interface IAddRegimeCategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: (category: IRegimeCategory) => void
}

/** Displays the form used to create a custom attendance regime category. */
export function AddRegimeCategoryDialog({
  open,
  onOpenChange,
  onCreated,
}: IAddRegimeCategoryDialogProps) {
  const { t } = useLocale()
  const [name, setName] = useState("")
  const [maxLateMinutes, setMaxLateMinutes] = useState<string>("")
  const [maxEarlyMinutes, setMaxEarlyMinutes] = useState<string>("")

  const { createCategory, isCreating } = useRegimeCategories()

  /** Validates dialog inputs and persists the new category. */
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t("application:dialogs.addRegimeCategory.title")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              {t("application:dialogs.addRegimeCategory.nameLabel")}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
              }}
              placeholder={t("application:dialogs.addRegimeCategory.namePlaceholder")}
              className="w-full px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {t("application:dialogs.addRegimeCategory.maxLateLabel")}
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={maxLateMinutes}
                  onChange={(e) => {
                    setMaxLateMinutes(e.target.value)
                  }}
                  min="0"
                  className="w-full px-3 py-2 pr-10 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                />
                <span className="absolute right-3 top-2 text-sm text-muted-foreground">
                  {t("application:dialogs.addRegimeCategory.minutesUnit")}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {t("application:dialogs.addRegimeCategory.maxEarlyLabel")}
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={maxEarlyMinutes}
                  onChange={(e) => {
                    setMaxEarlyMinutes(e.target.value)
                  }}
                  min="0"
                  className="w-full px-3 py-2 pr-10 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                />
                <span className="absolute right-3 top-2 text-sm text-muted-foreground">
                  {t("application:dialogs.addRegimeCategory.minutesUnit")}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false)
            }}
          >
            {t("common:actions.cancel")}
          </Button>
          <Button type="button" onClick={handleSave} disabled={isCreating}>
            {t("common:actions.save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
