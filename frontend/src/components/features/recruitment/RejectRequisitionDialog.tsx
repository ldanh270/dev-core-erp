import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useLocale } from "@/hooks/use-locale"

import { useState } from "react"

interface IRejectRequisitionDialogProps {
  requisitionCode: string
  open: boolean
  pending: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (reason: string) => void
}

/**
 * Confirmation dialog capturing the mandatory justification text when rejecting a job requisition.
 */
export function RejectRequisitionDialog({
  requisitionCode,
  open,
  pending,
  onOpenChange,
  onConfirm,
}: IRejectRequisitionDialogProps) {
  const { t } = useLocale()
  const [reason, setReason] = useState("")

  const close = (nextOpen: boolean) => {
    if (!nextOpen) setReason("")
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-md rounded-xl border-border bg-popover">
        <DialogHeader>
          <DialogTitle>
            {t("recruitment:coreDashboard.rejectRequisitionDialog.title", {
              code: requisitionCode,
            })}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="rejection-reason">
            {t("recruitment:coreDashboard.rejectRequisitionDialog.reasonLabel")}
          </Label>
          <Textarea
            id="rejection-reason"
            value={reason}
            onChange={(event) => {
              setReason(event.target.value)
            }}
            placeholder={t("recruitment:coreDashboard.rejectRequisitionDialog.reasonPlaceholder")}
            className="min-h-28 rounded-xl"
            maxLength={500}
          />
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => {
              close(false)
            }}
          >
            {t("recruitment:coreDashboard.rejectRequisitionDialog.cancel")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="rounded-full"
            disabled={!reason.trim() || pending}
            onClick={() => {
              onConfirm(reason.trim())
            }}
          >
            {pending
              ? t("recruitment:coreDashboard.rejectRequisitionDialog.rejecting")
              : t("recruitment:coreDashboard.rejectRequisitionDialog.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
