import { RejectRequisitionDialog } from "@/components/features/recruitment/RejectRequisitionDialog"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { REQUISITION_STATUS } from "@/config/entities/recruitment.config"
import {
  useApproveRequisition,
  useSubmitRequisitionForApproval,
} from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"
import type { IJobRequisition } from "@/types/recruitment.types"

import { useState } from "react"

import { Check, Eye, FilePlus2, Pencil, Send, X } from "lucide-react"

export interface IRequisitionRowActionsProps {
  requisition: IJobRequisition
  canCreateJd: boolean
  canSubmit: boolean
  canApprove: boolean
  canEdit: boolean
  onViewDetails: (id: string) => void
  onEdit: (req: IJobRequisition) => void
}

/**
 * Presentational action buttons in requisition data table rows for reviewing details,
 * drafting JD, submitting for approval, approving, rejecting, and editing.
 */
export function RequisitionRowActions({
  requisition,
  canCreateJd,
  canSubmit,
  canApprove,
  canEdit,
  onViewDetails,
  onEdit,
}: IRequisitionRowActionsProps) {
  const { t } = useLocale()
  const submit = useSubmitRequisitionForApproval()
  const approve = useApproveRequisition()
  const [isRejectOpen, setIsRejectOpen] = useState(false)

  return (
    <>
      <div
        className="flex items-center justify-end gap-1"
        onClick={(e) => {
          e.stopPropagation()
        }}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-muted hover:text-foreground size-8 "
              aria-label={t("recruitment:coreDashboard.requisitions.rowActions.viewDetailsAria", {
                code: requisition.code,
              })}
              onClick={() => {
                onViewDetails(requisition.id)
              }}
            >
              <Eye className="size-4 " />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {t("recruitment:coreDashboard.requisitions.rowActions.viewDetailsTooltip")}
          </TooltipContent>
        </Tooltip>

        {canEdit && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full hover:text-primary hover:bg-primary/10 size-8 "
                aria-label={t("recruitment:coreDashboard.requisitions.rowActions.editAria", {
                  code: requisition.code,
                })}
                onClick={() => {
                  onEdit(requisition)
                }}
              >
                <Pencil className="size-3.5 " />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {t("recruitment:coreDashboard.requisitions.rowActions.editTooltip")}
            </TooltipContent>
          </Tooltip>
        )}

        {canSubmit && requisition.status === REQUISITION_STATUS.DRAFT && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full hover:text-primary hover:bg-primary/10 size-8 "
                aria-label={t("recruitment:coreDashboard.requisitions.rowActions.submitAria", {
                  code: requisition.code,
                })}
                onClick={() => {
                  submit.mutate(requisition.id)
                }}
                disabled={submit.isPending}
              >
                <Send className="size-3.5 " />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {t("recruitment:coreDashboard.requisitions.rowActions.submitTooltip")}
            </TooltipContent>
          </Tooltip>
        )}

        {canApprove && requisition.status === REQUISITION_STATUS.PENDING_APPROVAL && (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-success hover:text-success hover:bg-success/10 size-8 "
                  aria-label={t("recruitment:coreDashboard.requisitions.rowActions.approveAria", {
                    code: requisition.code,
                  })}
                  onClick={() => {
                    approve.mutate({ id: requisition.id, data: { approved: true } })
                  }}
                  disabled={approve.isPending}
                >
                  <Check className="size-4 " />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("recruitment:coreDashboard.requisitions.rowActions.approveTooltip")}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-destructive hover:text-destructive hover:bg-destructive/10 size-8 "
                  aria-label={t("recruitment:coreDashboard.requisitions.rowActions.rejectAria", {
                    code: requisition.code,
                  })}
                  onClick={() => {
                    setIsRejectOpen(true)
                  }}
                  disabled={approve.isPending}
                >
                  <X className="size-4 " />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("recruitment:coreDashboard.requisitions.rowActions.rejectTooltip")}
              </TooltipContent>
            </Tooltip>
          </>
        )}

        {canCreateJd && requisition.status === REQUISITION_STATUS.APPROVED && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full hover:text-primary hover:bg-primary/10 size-8 "
                aria-label={t("recruitment:coreDashboard.requisitions.rowActions.createJdAria", {
                  code: requisition.code,
                })}
                onClick={() => {
                  routerNavigate(
                    `/recruitment/job-descriptions/create?requisitionId=${requisition.id}`,
                  )
                }}
              >
                <FilePlus2 className="size-3.5 " />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {t("recruitment:coreDashboard.requisitions.rowActions.createJdTooltip")}
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      <RejectRequisitionDialog
        requisitionCode={requisition.code}
        open={isRejectOpen}
        pending={approve.isPending}
        onOpenChange={setIsRejectOpen}
        onConfirm={(comment) => {
          approve.mutate(
            { id: requisition.id, data: { approved: false, comment } },
            {
              onSuccess: () => {
                setIsRejectOpen(false)
              },
            },
          )
        }}
      />
    </>
  )
}
