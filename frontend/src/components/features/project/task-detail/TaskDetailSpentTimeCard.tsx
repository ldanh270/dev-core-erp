import { PageCard, StatusPill, useConfirm, usePrompt } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { SPENT_TIME_STATUS } from "@/config/entities/project.config"
import { getSpentTimeStatusPillVariant } from "@/config/rules/spent-time.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { ISpentTime } from "@/types/spent-time.types"

import { Check, Clock, Edit, History, Trash2, X } from "lucide-react"

interface ITaskDetailSpentTimeCardProps {
  spentTimes?: ISpentTime[]
  isLoadingSpent: boolean
  totalSpentHours: number
  currentUserId?: string
  isAdminOrGM: boolean
  canApproveSpentTime: boolean
  onApprove: (id: string) => void
  onReject: (id: string, reason: string) => void
  onEdit: (item: ISpentTime) => void
  onDelete: (id: string) => void
}

function getActivityLabelKey(act: string) {
  switch (act.toLowerCase()) {
    case "develop":
      return "project:tasksKanban.spentTime.activities.develop" as const
    case "design":
      return "project:tasksKanban.spentTime.activities.design" as const
    case "test":
      return "project:tasksKanban.spentTime.activities.test" as const
    case "manage":
      return "project:tasksKanban.spentTime.activities.manage" as const
    case "other":
      return "project:tasksKanban.spentTime.activities.other" as const
    default:
      return null
  }
}

function getSpentTimeStatusLabelKey(status: string) {
  switch (status) {
    case SPENT_TIME_STATUS.PENDING:
      return "project:tasksKanban.spentTime.status.pending" as const
    case SPENT_TIME_STATUS.APPROVED:
      return "project:tasksKanban.spentTime.status.approved" as const
    case SPENT_TIME_STATUS.REJECTED:
      return "project:tasksKanban.spentTime.status.rejected" as const
    default:
      return null
  }
}

/** Summary card displaying logged hours, budget progress, and time logs for a task. */
export function TaskDetailSpentTimeCard({
  spentTimes,
  isLoadingSpent,
  totalSpentHours,
  currentUserId,
  isAdminOrGM,
  canApproveSpentTime,
  onApprove,
  onReject,
  onEdit,
  onDelete,
}: ITaskDetailSpentTimeCardProps) {
  const { t, locale } = useLocale()
  const confirm = useConfirm()
  const prompt = usePrompt()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  const formatActivity = (act: string) => {
    const key = getActivityLabelKey(act)
    return key ? t(key) : act
  }

  const formatStatus = (status: string) => {
    const key = getSpentTimeStatusLabelKey(status)
    return key ? t(key) : status
  }

  return (
    <PageCard className="p-6">
      <h3 className="mb-4 flex items-center justify-between border-b border-border pb-2 text-base font-bold text-foreground">
        <span className="flex items-center gap-1.5">
          <Clock className="size-4 text-muted-foreground" />
          {t("project:tasksKanban.spentTime.cardTitle")}
        </span>
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
          {t("project:tasksKanban.spentTime.hoursTotal", { hours: totalSpentHours.toFixed(1) })}
        </span>
      </h3>

      {isLoadingSpent ? (
        <div className="space-y-2">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      ) : !spentTimes || spentTimes.length === 0 ? (
        <div className="py-8 text-center text-xs italic text-muted-foreground">
          {t("project:tasksKanban.spentTime.emptyList")}
        </div>
      ) : (
        <div className="max-h-[350px] space-y-3 overflow-y-auto pr-1">
          {spentTimes.map((st) => {
            const isLogOwner = st.employeeId === currentUserId
            const isPending = st.status === SPENT_TIME_STATUS.PENDING
            const canDeleteLog = (isAdminOrGM || isLogOwner) && isPending
            const canEditLog = canDeleteLog
            const statusVariant = getSpentTimeStatusPillVariant(st.status)

            return (
              <div
                key={st.id}
                className="relative space-y-2 rounded-xl border border-border/60 bg-muted/10 p-3 transition-colors hover:bg-muted/30"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-foreground">{st.employee?.fullName}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {new Date(st.date).toLocaleDateString(dateLocale)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <StatusPill
                      variant={statusVariant}
                      className="px-2 py-0 text-[9px]"
                      label={formatStatus(st.status)}
                    />
                    <Badge
                      variant="outline"
                      className="rounded-full border-primary/10 bg-primary/5 text-[9px] font-black text-primary"
                    >
                      {t("project:tasksKanban.spentTime.hoursBadge", { hours: st.hours })}
                    </Badge>

                    {canApproveSpentTime && isPending && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          className="size-6 cursor-pointer rounded-full p-0 text-primary hover:bg-primary/10"
                          title={t("project:tasksKanban.spentTime.approveTitle")}
                          onClick={() => {
                            onApprove(st.id)
                          }}
                          aria-label={t("project:tasksKanban.spentTime.approveAria")}
                        >
                          <Check className="size-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          className="size-6 cursor-pointer rounded-full p-0 text-destructive hover:bg-destructive/10"
                          aria-label={t("project:tasksKanban.spentTime.rejectAria")}
                          title={t("project:tasksKanban.spentTime.rejectTitle")}
                          onClick={async () => {
                            const reason = await prompt({
                              title: t("project:tasksKanban.spentTime.rejectTitle"),
                              description: t("project:tasksKanban.spentTime.rejectReasonPrompt"),
                              placeholder: t(
                                "project:tasksKanban.spentTime.rejectReasonPlaceholder",
                              ),
                              confirmText: t("project:tasksKanban.spentTime.rejectTitle"),
                              variant: "destructive",
                              multiline: true,
                              required: true,
                            })
                            if (reason) {
                              onReject(st.id, reason)
                            }
                          }}
                        >
                          <X className="size-3" />
                        </Button>
                      </>
                    )}

                    {canEditLog && (
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        className="size-6 cursor-pointer rounded-full p-0 text-primary hover:bg-primary/10"
                        onClick={() => {
                          onEdit(st)
                        }}
                        aria-label={t("project:tasksKanban.spentTime.editAria")}
                      >
                        <Edit className="size-3" />
                      </Button>
                    )}
                    {canDeleteLog && (
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        className="size-6 cursor-pointer rounded-full p-0 text-destructive hover:bg-destructive/10"
                        onClick={async () => {
                          const confirmed = await confirm({
                            title: t("project:tasksKanban.spentTime.deleteTitle"),
                            description: t("project:tasksKanban.spentTime.deleteConfirm"),
                            confirmText: t("common:actions.delete"),
                            variant: "destructive",
                          })
                          if (confirmed) {
                            onDelete(st.id)
                          }
                        }}
                        aria-label={t("project:tasksKanban.spentTime.deleteAria")}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
                  <History className="size-3 text-muted-foreground" />
                  {formatActivity(st.activity)}
                  {st.workTimeType === "OVERTIME"
                    ? t("project:tasksKanban.spentTime.otSuffix")
                    : ""}
                </div>

                {st.rejectionReason && (
                  <div className="text-[10px] italic text-destructive">
                    {t("project:tasksKanban.spentTime.rejectionReason", {
                      reason: st.rejectionReason,
                    })}
                  </div>
                )}

                {st.comment && (
                  <div className="mt-1 rounded-lg border border-border/40 bg-background/50 p-2 text-xs italic text-muted-foreground">
                    &quot;{st.comment}&quot;
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </PageCard>
  )
}
