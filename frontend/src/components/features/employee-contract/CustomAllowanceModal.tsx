import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"

import { useState } from "react"

interface ICustomAllowanceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddAllowanceOption: (name: string) => void
}

export function CustomAllowanceModal({
  open,
  onOpenChange,
  onAddAllowanceOption,
}: ICustomAllowanceModalProps) {
  const { t } = useLocale()
  const [newAllowanceName, setNewAllowanceName] = useState("")

  const handleCreateCustomAllowance = () => {
    if (!newAllowanceName.trim()) return
    const name = newAllowanceName.trim()
    onAddAllowanceOption(name)
    setNewAllowanceName("")
    onOpenChange(false)
    toast.success(t("employees:contractsInsurance.customAllowanceModal.addedToast", { name }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">
            {t("employees:contractsInsurance.customAllowanceModal.title")}
          </DialogTitle>
        </DialogHeader>
        <div className="py-3 space-y-2">
          <Label className="text-xs font-medium">
            {t("employees:contractsInsurance.customAllowanceModal.nameLabel")}
          </Label>
          <Input
            placeholder={t("employees:contractsInsurance.customAllowanceModal.namePlaceholder")}
            value={newAllowanceName}
            onChange={(e) => {
              setNewAllowanceName(e.target.value)
            }}
            className="rounded-full"
          />
        </div>
        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false)
            }}
            className="rounded-full"
          >
            {t("employees:contractsInsurance.customAllowanceModal.cancel")}
          </Button>
          <Button
            type="button"
            onClick={handleCreateCustomAllowance}
            className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
          >
            {t("employees:contractsInsurance.customAllowanceModal.create")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
