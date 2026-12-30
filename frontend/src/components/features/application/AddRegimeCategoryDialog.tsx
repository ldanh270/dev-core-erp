import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useAddRegimeCategoryDialog } from "@/hooks/application/use-add-regime-category-dialog"
import type { IRegimeCategory } from "@/lib/api/regime-category.api"

/** Props contract for `AddRegimeCategoryDialog`. */
export interface IAddRegimeCategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: (category: IRegimeCategory) => void
}

/**
 * Renders the modal dialog for creating a custom attendance regime category.
 * UI only; form state, validation, and creation mutation live in `useAddRegimeCategoryDialog`.
 *
 * @param props - Dialog open state, visibility callback, and optional creation listener (`IAddRegimeCategoryDialogProps`).
 */
export function AddRegimeCategoryDialog({
  open,
  onOpenChange,
  onCreated,
}: IAddRegimeCategoryDialogProps) {
  const {
    t,
    name,
    setName,
    maxLateMinutes,
    setMaxLateMinutes,
    maxEarlyMinutes,
    setMaxEarlyMinutes,
    isCreating,
    handleSave,
  } = useAddRegimeCategoryDialog({ onOpenChange, onCreated })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-125">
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
          <Button
            type="button"
            onClick={() => {
              void handleSave()
            }}
            disabled={isCreating}
          >
            {t("common:actions.save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
