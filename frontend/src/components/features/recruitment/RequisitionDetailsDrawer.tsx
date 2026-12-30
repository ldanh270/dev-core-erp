import { AppDrawer } from "@/components/common"
import { RejectRequisitionDialog } from "@/components/features/recruitment/RejectRequisitionDialog"
import { RequisitionDrawerBody } from "@/components/features/recruitment/requisition-drawer/RequisitionDrawerBody"
import { RequisitionDrawerHeader } from "@/components/features/recruitment/requisition-drawer/RequisitionDrawerHeader"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { TooltipProvider } from "@/components/ui/tooltip"
import { REQUISITION_STATUS } from "@/config/entities/recruitment.config"
import { usePersonalEmployeeId } from "@/hooks/attendance/use-personal-employee-id"
import {
  useApproveRequisition,
  useRequisition,
  useSubmitRequisitionForApproval,
} from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import type { IJobRequisition } from "@/types/recruitment.types"

import { useState } from "react"

export interface IRequisitionDetailsDrawerProps {
  requisitionId: string | null
  onClose: () => void
  onEdit?: (requisition: IJobRequisition) => void
}

/**
 * Slide-over drawer presenting comprehensive details of a job requisition,
 * including salary ranges, approver details, candidate schemas, and approval actions.
 */
export function RequisitionDetailsDrawer({
  requisitionId,
  onClose,
  onEdit,
}: IRequisitionDetailsDrawerProps) {
  const { t } = useLocale()
  const { data: requisition, isLoading, error } = useRequisition(requisitionId || "")
  const { hasPermission } = usePermission()
  const employeeId = usePersonalEmployeeId()

  const submitMutation = useSubmitRequisitionForApproval()
  const approveMutation = useApproveRequisition()
  const [isRejectOpen, setIsRejectOpen] = useState(false)

  const canCreateJd = hasPermission("recruitment.jd.create")
  const canSubmit =
    requisition &&
    hasPermission("recruitment.update") &&
    Boolean(requisition.approverId) &&
    requisition.status === REQUISITION_STATUS.DRAFT
  const canApprove =
    requisition &&
    hasPermission("recruitment.requisition.approve") &&
    Boolean(requisition.approverId) &&
    requisition.approverId === employeeId &&
    requisition.status === REQUISITION_STATUS.PENDING_APPROVAL
  const canEdit =
    requisition &&
    hasPermission("recruitment.update") &&
    (requisition.status === REQUISITION_STATUS.DRAFT ||
      requisition.status === REQUISITION_STATUS.PENDING_APPROVAL)

  return (
    <AppDrawer isOpen={!!requisitionId} onClose={onClose} widthClassName="w-full sm:max-w-[50vw]">
      <TooltipProvider>
        {isLoading && (
          <div className="p-8 space-y-8 animate-in fade-in duration-300 mt-6">
            <div className="space-y-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-5 w-40" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full col-span-2 rounded-xl" />
            </div>
          </div>
        )}

        {!isLoading && (error || (!requisition && requisitionId)) && (
          <div className="p-8 flex flex-col items-center justify-center text-center h-full min-h-100">
            <h2 className="text-lg font-medium text-destructive mb-1">
              {t("recruitment:coreDashboard.requisitionDrawer.notFound.title")}
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              {t("recruitment:coreDashboard.requisitionDrawer.notFound.description")}
            </p>
            <Button onClick={onClose} variant="outline" size="sm" className="rounded-full">
              {t("recruitment:coreDashboard.requisitionDrawer.notFound.close")}
            </Button>
          </div>
        )}

        {!isLoading && requisition && (
          <div className="animate-in fade-in duration-300">
            <RequisitionDrawerHeader
              requisition={requisition}
              canEdit={canEdit}
              canSubmit={canSubmit}
              canApprove={canApprove}
              canCreateJd={canCreateJd}
              isSubmitPending={submitMutation.isPending}
              isApprovePending={approveMutation.isPending}
              onEdit={onEdit}
              onSubmit={() => submitMutation.mutate(requisition.id)}
              onApprove={() =>
                approveMutation.mutate({
                  id: requisition.id,
                  data: { approved: true },
                })
              }
              onOpenReject={() => {
                setIsRejectOpen(true)
              }}
              onClose={onClose}
            />
            <RequisitionDrawerBody requisition={requisition} />
          </div>
        )}
      </TooltipProvider>

      <RejectRequisitionDialog
        requisitionCode={requisition?.code ?? ""}
        open={isRejectOpen}
        pending={approveMutation.isPending}
        onOpenChange={setIsRejectOpen}
        onConfirm={(comment) => {
          if (requisition) {
            approveMutation.mutate(
              { id: requisition.id, data: { approved: false, comment } },
              {
                onSuccess: () => {
                  setIsRejectOpen(false)
                },
              },
            )
          }
        }}
      />
    </AppDrawer>
  )
}
