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
import { useLocale } from "@/hooks/use-locale"

import { CheckSquare } from "lucide-react"

/**
 * Props for PositionFormDialog component.
 */
export interface IPositionFormDialogProps {
  open: boolean
  editingId: string | null
  name: string
  code: string
  description: string
  allowedTrackers: string[]
  trackerLabels: Record<string, string>
  onOpenChange: (open: boolean) => void
  onNameChange: (val: string) => void
  onCodeChange: (val: string) => void
  onDescriptionChange: (val: string) => void
  onToggleTracker: (tracker: string) => void
  onSubmit: (e: React.FormEvent) => Promise<void>
}

/**
 * Modal dialog for creating or editing position definitions and tracker authorization rules.
 */
export function PositionFormDialog({
  open,
  editingId,
  name,
  code,
  description,
  allowedTrackers,
  trackerLabels,
  onOpenChange,
  onNameChange,
  onCodeChange,
  onDescriptionChange,
  onToggleTracker,
  onSubmit,
}: IPositionFormDialogProps) {
  const { t } = useLocale()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            {editingId
              ? t("security:accessLogs.positions.form.editTitle")
              : t("security:accessLogs.positions.form.createTitle")}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {t("security:accessLogs.positions.form.description")}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            void onSubmit(e)
          }}
          className="space-y-6 py-2"
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-bold">
                {t("security:accessLogs.positions.form.nameLabel")}
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => {
                  onNameChange(e.target.value)
                }}
                placeholder={t("security:accessLogs.positions.form.namePlaceholder")}
                className="rounded-full h-10 text-sm"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="code" className="text-xs font-bold">
                {t("security:accessLogs.positions.form.codeLabel")}
              </Label>
              <Input
                id="code"
                value={code}
                onChange={(e) => {
                  onCodeChange(e.target.value)
                }}
                placeholder={t("security:accessLogs.positions.form.codePlaceholder")}
                className="rounded-full h-10 text-sm font-mono"
                disabled={!!editingId}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="desc" className="text-xs font-bold">
              {t("security:accessLogs.positions.form.descriptionLabel")}
            </Label>
            <Textarea
              id="desc"
              value={description}
              onChange={(e) => {
                onDescriptionChange(e.target.value)
              }}
              placeholder={t("security:accessLogs.positions.form.descriptionPlaceholder")}
              className="rounded-xl min-h-[60px] text-sm"
            />
          </div>

          <div className="space-y-3 border-t border-border/40 pt-4">
            <div>
              <Label className="text-xs font-black uppercase text-foreground">
                {t("security:accessLogs.positions.form.trackersSectionTitle")}
              </Label>
              <p className="text-[10px] text-muted-foreground mt-0.5 mb-3">
                {t("security:accessLogs.positions.form.trackersSectionHint")}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(trackerLabels).map(([key, label]) => {
                  const isChecked = allowedTrackers.includes(key)
                  return (
                    <button
                      type="button"
                      key={key}
                      onClick={() => {
                        onToggleTracker(key)
                      }}
                      className={`flex items-center gap-2 p-2.5 rounded-full border text-left transition-all duration-200 cursor-pointer ${
                        isChecked
                          ? "bg-primary/5 border-primary text-primary"
                          : "bg-background border-border hover:bg-muted/30"
                      }`}
                    >
                      <CheckSquare
                        className={`size-4 shrink-0 ${isChecked ? "text-primary fill-primary/10" : "text-muted-foreground"}`}
                      />
                      <span className="text-xs font-semibold leading-tight line-clamp-1">
                        {label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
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
              {t("security:accessLogs.common.cancelAction")}
            </Button>
            <Button
              type="submit"
              className="rounded-full text-xs h-9 bg-primary text-primary-foreground hover:bg-primary/95"
            >
              {editingId
                ? t("security:accessLogs.positions.form.submitEdit")
                : t("security:accessLogs.positions.form.submitCreate")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
