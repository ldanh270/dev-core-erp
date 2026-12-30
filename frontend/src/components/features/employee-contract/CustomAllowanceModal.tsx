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
import { useCustomAllowanceModal } from "@/hooks/employee-contract/use-custom-allowance-modal"
import { useLocale } from "@/hooks/use-locale"

/** Props contract for `CustomAllowanceModal`. */
export interface ICustomAllowanceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddAllowanceOption: (name: string) => void
}

/**
 * Renders the dialog for adding a custom allowance type label to the contract allowance dropdown.
 * UI only; input state and creation flow live in `useCustomAllowanceModal`.
 *
 * @param props - Dialog open state and option-registration callback (`ICustomAllowanceModalProps`).
 */
export function CustomAllowanceModal({
  open,
  onOpenChange,
  onAddAllowanceOption,
}: ICustomAllowanceModalProps) {
  const { t } = useLocale()
  const { newAllowanceName, setNewAllowanceName, handleClose, handleCreateCustomAllowance } =
    useCustomAllowanceModal({ onOpenChange, onAddAllowanceOption })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-100 rounded-xl">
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
            onChange={(e) => setNewAllowanceName(e.target.value)}
            className="rounded-full"
          />
        </div>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={handleClose} className="rounded-full">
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
