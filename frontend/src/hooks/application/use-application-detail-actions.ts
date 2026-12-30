import { APPLICATION_STATUS, APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { LEAVE_QUERY_KEYS } from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { type IApplication, applicationApi } from "@/lib/api/application.api"
import { toast } from "@/lib/toast"
import { useAuthStore } from "@/store/auth-store"
import { extractErrorMessage } from "@/utils/error-helper"

import { useState } from "react"

import { useQueryClient } from "@tanstack/react-query"

/** Input options for `useApplicationDetailActions`. */
export interface IUseApplicationDetailActionsOptions {
  application: IApplication | null
  mode: "mine" | "manage" | "all"
  onClose: () => void
  onRevokeMutated?: () => void
}

/**
 * Computes approval, shift-swap, and leave-revocation action visibility flags
 * and orchestrates revocation API mutations for `ApplicationDetailFooterActions`.
 *
 * @param options - Active application, drawer mode, close handler, and post-revoke refresh callback.
 * @returns Translation helper, action eligibility booleans, busy state, and revoke handlers.
 */
export function useApplicationDetailActions({
  application,
  mode,
  onClose,
  onRevokeMutated,
}: IUseApplicationDetailActionsOptions) {
  const { t } = useLocale()
  const { hasAnyPermission } = usePermission()
  const currentUserId = useAuthStore((state) => state.user?.id)
  const queryClient = useQueryClient()
  const [isRevokeBusy, setIsRevokeBusy] = useState(false)

  const isPending = application?.status === APPLICATION_STATUS.PENDING
  const isPartnerPending = application?.status === APPLICATION_STATUS.PARTNER_PENDING
  const isApprovedLeave =
    application?.type?.toUpperCase() === APPLICATION_TYPES.LEAVE.LABEL &&
    application?.status === APPLICATION_STATUS.APPROVED
  const isRevokePending = application?.revokeStatus === "PENDING"
  const isOwner = Boolean(application && currentUserId === application.employeeId)

  const canManagePending = Boolean(application) && mode === "manage" && isPending
  const canManagePartnerPending = Boolean(application) && mode === "manage" && isPartnerPending

  const canRequestRevoke =
    isApprovedLeave &&
    !isRevokePending &&
    (isOwner ||
      hasAnyPermission(["leave.balance.adjust", "leave.revoke.approve", "application.approve.all"]))

  const canReviewRevoke =
    isApprovedLeave &&
    isRevokePending &&
    !isOwner &&
    hasAnyPermission([
      "leave.revoke.approve",
      "application.approve.all",
      "application.approve.subordinates",
      "application.approve",
    ])

  const handleRequestRevoke = async () => {
    if (!application) return
    const reason = window.prompt(t("leave:revoke.reasonPrompt"))
    if (!reason || reason.trim().length < 5) return
    setIsRevokeBusy(true)
    try {
      await applicationApi.requestRevoke(application.id, reason.trim())
      toast.success(t("leave:revoke.requestSuccess"))
      void queryClient.invalidateQueries({ queryKey: LEAVE_QUERY_KEYS.ALL })
      onRevokeMutated?.()
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) || "Failed to request revocation")
    } finally {
      setIsRevokeBusy(false)
    }
  }

  const handleApproveRevoke = async () => {
    if (!application) return
    setIsRevokeBusy(true)
    try {
      await applicationApi.approveRevoke(application.id)
      toast.success(t("leave:revoke.approveSuccess"))
      void queryClient.invalidateQueries({ queryKey: LEAVE_QUERY_KEYS.ALL })
      onRevokeMutated?.()
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) || "Failed to approve revocation")
    } finally {
      setIsRevokeBusy(false)
    }
  }

  const handleRejectRevoke = async () => {
    if (!application) return
    const rejectReason = window.prompt(t("leave:revoke.rejectPrompt"))
    if (!rejectReason || rejectReason.trim().length < 5) return
    setIsRevokeBusy(true)
    try {
      await applicationApi.rejectRevoke(application.id, rejectReason.trim())
      toast.success(t("leave:revoke.rejectSuccess"))
      onRevokeMutated?.()
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err) || "Failed to reject revocation")
    } finally {
      setIsRevokeBusy(false)
    }
  }

  return {
    t,
    isRevokeBusy,
    canManagePending,
    canManagePartnerPending,
    canRequestRevoke,
    canReviewRevoke,
    handleRequestRevoke,
    handleApproveRevoke,
    handleRejectRevoke,
  }
}
