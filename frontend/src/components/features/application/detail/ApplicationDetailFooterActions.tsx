import { Button } from "@/components/ui/button"
import { useApplicationDetailActions } from "@/hooks/application/use-application-detail-actions"
import type { IApplication } from "@/lib/api/application.api"

import { Check, RotateCcw, X } from "lucide-react"

/** Props contract for `ApplicationDetailFooterActions`. */
export interface IApplicationDetailFooterActionsProps {
  application: IApplication | null
  mode: "mine" | "manage" | "all"
  onClose: () => void
  onApprove?: (app: IApplication) => void
  onReject?: (app: IApplication) => void
  onSwapConfirm?: (app: IApplication) => void
  onSwapReject?: (app: IApplication) => void
  onRevokeMutated?: () => void
}

/**
 * Renders contextual drawer footer action buttons (close, approve/reject,
 * shift-swap confirmation, and leave revocation controls).
 * Permission checks and revocation API mutations live in `useApplicationDetailActions`.
 *
 * @param props - Application entity, view mode, and decision callbacks (`IApplicationDetailFooterActionsProps`).
 */
export function ApplicationDetailFooterActions({
  application,
  mode,
  onClose,
  onApprove,
  onReject,
  onSwapConfirm,
  onSwapReject,
  onRevokeMutated,
}: IApplicationDetailFooterActionsProps) {
  const {
    t,
    isRevokeBusy,
    canManagePending,
    canManagePartnerPending,
    canRequestRevoke,
    canReviewRevoke,
    handleRequestRevoke,
    handleApproveRevoke,
    handleRejectRevoke,
  } = useApplicationDetailActions({ application, mode, onClose, onRevokeMutated })

  return (
    <>
      <Button type="button" variant="outline" onClick={onClose}>
        {t("common:actions.close")}
      </Button>
      {application && canManagePending && (
        <>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onReject?.(application)}
            className="gap-2 font-semibold"
          >
            <X size={16} />
            {t("application:detail.actions.reject")}
          </Button>
          <Button
            type="button"
            onClick={() => onApprove?.(application)}
            className="gap-2 font-semibold"
          >
            <Check size={16} />
            {t("application:detail.actions.approve")}
          </Button>
        </>
      )}
      {application && canManagePartnerPending && (
        <>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onSwapReject?.(application)}
            className="gap-2 font-semibold"
          >
            <X size={16} />
            {t("application:detail.actions.swapReject")}
          </Button>
          <Button
            type="button"
            onClick={() => onSwapConfirm?.(application)}
            className="gap-2 font-semibold"
          >
            <Check size={16} />
            {t("application:detail.actions.swapConfirm")}
          </Button>
        </>
      )}
      {canRequestRevoke && (
        <Button
          type="button"
          variant="outline"
          disabled={isRevokeBusy}
          onClick={() => {
            void handleRequestRevoke()
          }}
          className="gap-2 font-semibold"
        >
          <RotateCcw size={15} />
          {t("leave:revoke.requestBtn")}
        </Button>
      )}
      {canReviewRevoke && (
        <>
          <Button
            type="button"
            variant="destructive"
            disabled={isRevokeBusy}
            onClick={() => {
              void handleRejectRevoke()
            }}
            className="gap-2 font-semibold"
          >
            <X size={16} />
            {t("leave:revoke.rejectBtn")}
          </Button>
          <Button
            type="button"
            disabled={isRevokeBusy}
            onClick={() => {
              void handleApproveRevoke()
            }}
            className="gap-2 font-semibold"
          >
            <Check size={16} />
            {t("leave:revoke.approveBtn")}
          </Button>
        </>
      )}
    </>
  )
}
