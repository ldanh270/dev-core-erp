import { AppModal } from "@/components/common/AppModal"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { IApplication } from "@/lib/api/application.api"
import { toast } from "@/lib/toast"

import { useState } from "react"

/** Props for the application rejection dialog requiring a reviewer reason. */
export interface IRejectDialogProps {
  app: IApplication
  onCancel: () => void
  onConfirm: (reason: string) => void
  isLoading: boolean
  title?: string
  description?: string
  optionalReason?: boolean
}

/** Renders the modal prompting an approver for a required rejection reason before declining an application. */
export function RejectDialog({
  onCancel,
  onConfirm,
  isLoading,
  title,
  description,
  optionalReason,
}: IRejectDialogProps) {
  const { t } = useLocale()
  const [reason, setReason] = useState("")

  const resolvedTitle = title ?? t("application:dialogs.reject.defaultTitle")
  const resolvedDescription = description ?? t("application:dialogs.reject.defaultDescription")

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!optionalReason && !reason.trim()) {
      toast.error(t("application:dialogs.reject.reasonRequired"))
      return
    }
    onConfirm(reason)
  }

  return (
    <AppModal
      isOpen={true}
      onClose={onCancel}
      title={resolvedTitle}
      description={resolvedDescription}
      widthClassName="sm:max-w-md"
      footerActions={
        <div className="flex w-full items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="rounded-full px-5 font-medium"
          >
            {t("application:dialogs.reject.cancelAction")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              handleSubmit()
            }}
            disabled={isLoading}
            className="rounded-full px-5 font-medium"
          >
            {isLoading
              ? t("common:actions.processing")
              : t("application:dialogs.reject.confirmAction")}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <label htmlFor="reject-reason-input" className="text-sm font-medium text-foreground">
          {t("application:dialogs.reject.reasonLabel")}{" "}
          {!optionalReason && <span className="text-destructive">*</span>}
        </label>
        <textarea
          id="reject-reason-input"
          rows={3}
          required={!optionalReason}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value)
          }}
          placeholder={t("application:dialogs.reject.reasonPlaceholder")}
          className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
        />
      </form>
    </AppModal>
  )
}
