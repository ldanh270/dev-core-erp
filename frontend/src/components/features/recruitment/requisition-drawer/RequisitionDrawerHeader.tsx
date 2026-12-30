import { StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  REQUISITION_STATUS,
  getRequisitionPriorityBadgeVariant,
  getRequisitionPriorityLabel,
  getRequisitionStatusLabel,
  getRequisitionStatusVariant,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"
import type { IJobRequisition } from "@/types/recruitment.types"

import { Check, FilePlus2, Pencil, Send, X } from "lucide-react"

/** Props contract for `RequisitionDrawerHeader`. */
export interface IRequisitionDrawerHeaderProps {
  requisition: IJobRequisition
  canEdit?: boolean | null
  canSubmit?: boolean | null
  canApprove?: boolean | null
  canCreateJd?: boolean
  isSubmitPending?: boolean
  isApprovePending?: boolean
  onEdit?: (requisition: IJobRequisition) => void
  onSubmit: () => void
  onApprove: () => void
  onOpenReject: () => void
  onClose: () => void
}

/**
 * Renders the top summary banner and lifecycle action buttons inside `RequisitionDetailsDrawer`.
 */
export function RequisitionDrawerHeader({
  requisition,
  canEdit,
  canSubmit,
  canApprove,
  canCreateJd,
  isSubmitPending,
  isApprovePending,
  onEdit,
  onSubmit,
  onApprove,
  onOpenReject,
  onClose,
}: IRequisitionDrawerHeaderProps) {
  const { t } = useLocale()

  return (
    <div className="px-8 pt-14 pb-6 bg-muted/20 border-b border-border">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono bg-background border border-border px-2 py-0.5 rounded text-xs font-semibold text-primary">
              {requisition.code}
            </span>
            <Badge
              variant={getRequisitionPriorityBadgeVariant(requisition.priority)}
              className="rounded-full px-2.5 py-0.5 text-xs"
            >
              {getRequisitionPriorityLabel(requisition.priority)}
            </Badge>
          </div>
          <StatusPill
            label={getRequisitionStatusLabel(requisition.status)}
            variant={getRequisitionStatusVariant(requisition.status)}
          />
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{requisition.title}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {requisition.department ||
              t("recruitment:coreDashboard.requisitionDrawer.noDepartmentSelected")}{" "}
            {requisition.positionLevel
              ? t("recruitment:coreDashboard.requisitionDrawer.levelBullet", {
                  level: requisition.positionLevel,
                })
              : ""}
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2 pt-2 border-t border-border/50 flex-wrap">
          {canEdit && onEdit && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full gap-1.5"
                  onClick={() => {
                    onClose()
                    onEdit(requisition)
                  }}
                >
                  <Pencil size={14} className="text-primary" />{" "}
                  {t("recruitment:coreDashboard.requisitionDrawer.actions.edit")}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("recruitment:coreDashboard.requisitionDrawer.actions.editTooltip")}
              </TooltipContent>
            </Tooltip>
          )}

          {canSubmit && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="default"
                  size="sm"
                  className="rounded-full gap-1.5"
                  disabled={isSubmitPending}
                  onClick={onSubmit}
                >
                  <Send size={14} />{" "}
                  {t("recruitment:coreDashboard.requisitionDrawer.actions.submit")}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("recruitment:coreDashboard.requisitionDrawer.actions.submitTooltip")}
              </TooltipContent>
            </Tooltip>
          )}

          {canApprove && (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="default"
                    size="sm"
                    className="rounded-full gap-1.5 bg-success text-success-foreground hover:bg-success/90"
                    disabled={isApprovePending}
                    onClick={onApprove}
                  >
                    <Check size={14} />{" "}
                    {t("recruitment:coreDashboard.requisitionDrawer.actions.approve")}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {t("recruitment:coreDashboard.requisitionDrawer.actions.approveTooltip")}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="rounded-full gap-1.5"
                    disabled={isApprovePending}
                    onClick={onOpenReject}
                  >
                    <X size={14} />{" "}
                    {t("recruitment:coreDashboard.requisitionDrawer.actions.reject")}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {t("recruitment:coreDashboard.requisitionDrawer.actions.rejectTooltip")}
                </TooltipContent>
              </Tooltip>
            </>
          )}

          {canCreateJd && requisition.status === REQUISITION_STATUS.APPROVED && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full gap-1.5 text-primary border-primary/30 hover:bg-primary/10"
                  onClick={() => {
                    onClose()
                    routerNavigate(
                      `/recruitment/requisitions/${requisition.id}/postings?createPosting=1`,
                    )
                  }}
                >
                  <FilePlus2 size={14} />{" "}
                  {t("recruitment:coreDashboard.requisitionDrawer.actions.createPosting")}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("recruitment:coreDashboard.requisitionDrawer.actions.createPostingTooltip")}
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  )
}
