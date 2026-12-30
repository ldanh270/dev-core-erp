import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useProcessApproval } from "@/hooks/attendance/use-shift-change-requests"
import { useLocale } from "@/hooks/use-locale"

import { useState } from "react"

import { Loader2 } from "lucide-react"

interface IRejectApprovalDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  approvalId: string
}

/**
 * Presentational modal dialog capturing a mandatory rejection reason for an approval queue item.
 */
export default function RejectApprovalDialog({
  open,
  onOpenChange,
  approvalId,
}: IRejectApprovalDialogProps) {
  const { t } = useLocale()
  const [reason, setReason] = useState("")
  const mutation = useProcessApproval()

  const handleReject = () => {
    if (!reason.trim()) return
    mutation.mutate(
      { id: approvalId, status: "REJECTED", rejectReason: reason },
      {
        onSuccess: () => {
          setReason("")
          onOpenChange(false)
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("attendance:recordsSummary.rejectDialog.title")}</DialogTitle>
          <DialogDescription>
            {t("attendance:recordsSummary.rejectDialog.description")}
          </DialogDescription>
        </DialogHeader>

        <Textarea
          value={reason}
          onChange={(e) => {
            setReason(e.target.value)
          }}
          placeholder={t("attendance:recordsSummary.rejectDialog.reasonPlaceholder")}
          className="resize-none h-24 mt-2"
        />

        <DialogFooter className="mt-4">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false)
            }}
          >
            {t("attendance:recordsSummary.rejectDialog.cancel")}
          </Button>
          <Button
            variant="destructive"
            onClick={handleReject}
            disabled={!reason.trim() || mutation.isPending}
          >
            {mutation.isPending && <Loader2 className="mr-2 size-4  animate-spin" />}
            {t("attendance:recordsSummary.rejectDialog.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
