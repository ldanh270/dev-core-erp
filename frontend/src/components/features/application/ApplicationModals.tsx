import { useLocale } from "@/hooks/use-locale"
import type { IApplication } from "@/lib/api/application.api"

import { RejectDialog } from "./RejectDialog"
import { SubmitApplicationModal } from "./SubmitApplicationModal"

export interface IApplicationModalsProps {
  showSubmitModal: boolean
  onCloseSubmit: () => void
  onSuccessSubmit: () => void
  rejectTarget: IApplication | null
  onCloseReject: () => void
  onConfirmReject: (reason: string) => void
  isRejectProcessing: boolean
  swapConfirmTarget: IApplication | null
  onCloseSwapReject: () => void
  onConfirmSwapReject: (reason: string) => void
  isSwapRejectProcessing: boolean
}

/** Mounts modals and dialogs needed across application dashboard views. */
export function ApplicationModals({
  showSubmitModal,
  onCloseSubmit,
  onSuccessSubmit,
  rejectTarget,
  onCloseReject,
  onConfirmReject,
  isRejectProcessing,
  swapConfirmTarget,
  onCloseSwapReject,
  onConfirmSwapReject,
  isSwapRejectProcessing,
}: IApplicationModalsProps) {
  const { t } = useLocale()

  return (
    <>
      {showSubmitModal && (
        <SubmitApplicationModal onClose={onCloseSubmit} onSuccess={onSuccessSubmit} />
      )}
      {rejectTarget && (
        <RejectDialog
          app={rejectTarget}
          onCancel={onCloseReject}
          onConfirm={onConfirmReject}
          isLoading={isRejectProcessing}
        />
      )}
      {swapConfirmTarget && (
        <RejectDialog
          app={swapConfirmTarget}
          onCancel={onCloseSwapReject}
          onConfirm={onConfirmSwapReject}
          isLoading={isSwapRejectProcessing}
          title={t("application:dialogs.reject.swapRejectTitle")}
          description={t("application:dialogs.reject.swapRejectDescription")}
          optionalReason={true}
        />
      )}
    </>
  )
}
