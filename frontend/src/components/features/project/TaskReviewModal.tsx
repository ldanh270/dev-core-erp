import { SafeHtml } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import { Textarea } from "@/components/ui/textarea"
import { TASK_STATUS } from "@/config/entities/project.config"
import { useTaskReview } from "@/hooks/project/use-task-review"
import { useLocale } from "@/hooks/use-locale"
import type { ITask } from "@/types/task.types"

import type { FormEvent } from "react"

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CornerDownRight,
  FileText,
  XCircle,
} from "lucide-react"

function getStatusLabelKey(status: string) {
  switch (status) {
    case TASK_STATUS.TODO:
      return "project:tasksKanban.status.todo" as const
    case TASK_STATUS.IN_PROGRESS:
      return "project:tasksKanban.status.inProgress" as const
    case TASK_STATUS.IN_REVIEW:
      return "project:tasksKanban.status.inReview" as const
    case TASK_STATUS.DONE:
      return "project:tasksKanban.status.done" as const
    case TASK_STATUS.CANCELLED:
      return "project:tasksKanban.status.cancelled" as const
    case TASK_STATUS.REOPENED:
      return "project:tasksKanban.status.reopened" as const
    default:
      return null
  }
}

function TaskReviewStatusBanner({ task }: { task: ITask }) {
  const { t } = useLocale()
  const statusKey = getStatusLabelKey(task.status)

  return (
    <>
      <div className="flex items-center justify-between text-xs border-b border-border/40 pb-2">
        <span className="text-muted-foreground font-medium">
          {t("project:tasksKanban.reviewModal.currentStatus")}
        </span>
        <Badge variant="outline" className="capitalize rounded-full font-semibold px-2.5 py-0.5">
          {statusKey ? t(statusKey) : task.status}
        </Badge>
      </div>

      {/* Display previous rejection reason if reopened */}
      {task.status === TASK_STATUS.REOPENED && task.rejectionReason && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600">
            <AlertTriangle className="size-4" />
            <span>{t("project:tasksKanban.reviewModal.leaderRejectionTitle")}</span>
          </div>
          <p className="text-xs text-muted-foreground italic pl-5">
            &ldquo;{task.rejectionReason}&rdquo;
          </p>
        </div>
      )}

      {/* Done state details */}
      {task.status === TASK_STATUS.DONE && (
        <div className="rounded-xl bg-green-500/10 border border-green-500/25 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-green-600">
            <CheckCircle2 className="size-4" />
            <span>{t("project:tasksKanban.reviewModal.doneBannerTitle")}</span>
          </div>
          {task.resultNotes && (
            <div className="text-xs text-muted-foreground pl-5 space-y-1">
              <span className="font-bold">
                {t("project:tasksKanban.reviewModal.resultNotesLabel")}{" "}
              </span>
              <SafeHtml
                content={task.resultNotes}
                className="prose prose-sm dark:prose-invert max-w-none text-xs text-foreground mt-1"
              />
            </div>
          )}
        </div>
      )}
    </>
  )
}

function TaskEmployeeSubmitSection({
  task,
  resultNotes,
  setResultNotes,
  isPending,
  handleSubmitWork,
}: {
  task: ITask
  resultNotes: string
  setResultNotes: (v: string) => void
  isPending: boolean
  handleSubmitWork: (e: FormEvent) => void
}) {
  const { t } = useLocale()

  return task.status !== TASK_STATUS.DONE && task.status !== TASK_STATUS.IN_REVIEW ? (
    <form onSubmit={handleSubmitWork} className="space-y-4">
      <div className="space-y-1.5">
        <Label
          htmlFor="resultNotes"
          className="text-xs font-semibold text-muted-foreground flex items-center gap-1"
        >
          <CornerDownRight className="size-3.5 text-muted-foreground" />
          {t("project:tasksKanban.reviewModal.submitNotesLabel")}
        </Label>
        <RichTextEditor
          value={resultNotes}
          onChange={setResultNotes}
          placeholder={t("project:tasksKanban.reviewModal.submitNotesPlaceholder")}
        />
      </div>

      <Button type="submit" className="w-full rounded-full text-xs font-bold" disabled={isPending}>
        {isPending
          ? t("project:tasksKanban.reviewModal.submitting")
          : t("project:tasksKanban.reviewModal.submitForReview")}
      </Button>
    </form>
  ) : task.status === TASK_STATUS.IN_REVIEW ? (
    <div className="space-y-4 rounded-xl border border-border/40 p-4 bg-muted/5">
      <div className="flex items-center gap-2 text-xs font-bold text-purple-600 animate-pulse">
        <Clock className="size-4" />
        <span>{t("project:tasksKanban.reviewModal.waitingForReview")}</span>
      </div>
      <div className="space-y-2 text-xs pt-1 border-t border-border/40">
        {task.resultNotes && (
          <div className="space-y-1">
            <span className="font-bold text-muted-foreground">
              {t("project:tasksKanban.reviewModal.submittedNotesLabel")}{" "}
            </span>
            <SafeHtml
              content={task.resultNotes}
              className="prose prose-sm dark:prose-invert max-w-none text-xs text-foreground bg-muted/20 p-2.5 rounded-lg border border-border/40 mt-1"
            />
          </div>
        )}
      </div>
    </div>
  ) : null
}

function TaskLeaderReviewSection({
  task,
  isRejecting,
  setIsRejecting,
  rejectionReason,
  setRejectionReason,
  isPending,
  handleApprove,
  handleReject,
}: {
  task: ITask
  isRejecting: boolean
  setIsRejecting: (v: boolean) => void
  rejectionReason: string
  setRejectionReason: (v: string) => void
  isPending: boolean
  handleApprove: () => void
  handleReject: (e: FormEvent) => void
}) {
  const { t } = useLocale()

  return task.status === TASK_STATUS.IN_REVIEW ? (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/40 p-4 bg-muted/5 space-y-2 text-xs">
        <span className="font-bold text-muted-foreground uppercase text-[10px] tracking-wider block">
          {t("project:tasksKanban.reviewModal.employeeSubmissionHeader")}
        </span>
        {task.resultNotes && (
          <div className="bg-muted/10 p-2.5 rounded-lg border border-border/40 space-y-1">
            <span className="font-bold text-[10px] uppercase text-muted-foreground">
              {t("project:tasksKanban.reviewModal.descriptionPrefix")}{" "}
            </span>
            <SafeHtml
              content={task.resultNotes}
              className="prose prose-sm dark:prose-invert max-w-none text-xs text-foreground"
            />
          </div>
        )}
      </div>

      {/* Action Choices */}
      {!isRejecting ? (
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button
            variant="outline"
            onClick={() => {
              setIsRejecting(true)
            }}
            className="rounded-full text-xs font-bold border-rose-500/40 text-rose-600 hover:bg-rose-500/10 hover:text-rose-700"
            disabled={isPending}
          >
            <XCircle className="size-4 mr-1.5 shrink-0" />{" "}
            {t("project:tasksKanban.reviewModal.requestChanges")}
          </Button>
          <Button
            onClick={handleApprove}
            className="rounded-full text-xs font-bold bg-green-600 hover:bg-green-700 text-white"
            disabled={isPending}
          >
            <CheckCircle2 className="size-4 mr-1.5 shrink-0" />{" "}
            {t("project:tasksKanban.reviewModal.approveComplete")}
          </Button>
        </div>
      ) : (
        <form onSubmit={handleReject} className="space-y-3.5 border-t border-border/40 pt-4">
          <div className="space-y-1.5">
            <Label htmlFor="rejectionReason" className="text-xs font-bold text-rose-600">
              {t("project:tasksKanban.reviewModal.rejectionReasonLabel")}
            </Label>
            <Textarea
              id="rejectionReason"
              placeholder={t("project:tasksKanban.reviewModal.rejectionReasonPlaceholder")}
              value={rejectionReason}
              onChange={(e) => {
                setRejectionReason(e.target.value)
              }}
              className="rounded-xl text-xs resize-none h-20"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsRejecting(false)
              }}
              className="rounded-full text-xs font-semibold"
            >
              {t("common:actions.cancel")}
            </Button>
            <Button
              type="submit"
              variant="destructive"
              size="sm"
              className="rounded-full text-xs font-bold bg-rose-600 hover:bg-rose-700"
              disabled={isPending}
            >
              {t("project:tasksKanban.reviewModal.confirmRequestChanges")}
            </Button>
          </div>
        </form>
      )}
    </div>
  ) : task.status !== TASK_STATUS.DONE ? (
    <div className="space-y-3 pt-2">
      <p className="text-xs text-muted-foreground font-medium">
        {t("project:tasksKanban.reviewModal.directApproveNotice")}
      </p>
      <Button
        onClick={handleApprove}
        className="w-full rounded-full text-xs font-bold bg-green-600 hover:bg-green-700 text-white"
        disabled={isPending}
      >
        <CheckCircle2 className="size-4 mr-1.5 shrink-0" />{" "}
        {t("project:tasksKanban.reviewModal.directApproveButton")}
      </Button>
    </div>
  ) : null
}

interface ITaskReviewModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  task: ITask
  projectId: string
  isLeader: boolean
  isAdminOrGM: boolean
}

/** Review modal for task assignees to submit completion and leaders to approve or reject. */
export function TaskReviewModal({
  isOpen,
  onOpenChange,
  task,
  projectId,
  isLeader,
  isAdminOrGM,
}: ITaskReviewModalProps) {
  const { t } = useLocale()
  const {
    resultNotes,
    setResultNotes,
    isRejecting,
    setIsRejecting,
    rejectionReason,
    setRejectionReason,
    formError,
    submitReviewMutation,
    handleSubmitWork,
    handleApprove,
    handleReject,
  } = useTaskReview({ task, projectId, onOpenChange })

  const canApprove = isLeader || isAdminOrGM

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-125 rounded-xl bg-background border-border p-6 shadow-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <FileText className="size-5 text-primary" />
            <DialogTitle className="text-lg font-bold text-foreground">
              {t("project:tasksKanban.reviewModal.title")}
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            {task.title}
          </DialogDescription>
        </DialogHeader>

        {formError && (
          <div className="rounded-full bg-destructive/10 px-4 py-2 text-xs text-destructive font-medium border border-destructive/20 mt-2">
            {formError}
          </div>
        )}

        <div className="space-y-4 pt-3">
          <TaskReviewStatusBanner task={task} />

          {!canApprove && (
            <TaskEmployeeSubmitSection
              task={task}
              resultNotes={resultNotes}
              setResultNotes={setResultNotes}
              isPending={submitReviewMutation.isPending}
              handleSubmitWork={handleSubmitWork}
            />
          )}

          {canApprove && (
            <TaskLeaderReviewSection
              task={task}
              isRejecting={isRejecting}
              setIsRejecting={setIsRejecting}
              rejectionReason={rejectionReason}
              setRejectionReason={setRejectionReason}
              isPending={submitReviewMutation.isPending}
              handleApprove={handleApprove}
              handleReject={handleReject}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
