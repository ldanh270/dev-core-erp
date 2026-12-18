import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { POSTING_CHANNELS } from "@/config/entities/recruitment.config"
import { useCreateJobPostingDialog } from "@/hooks/recruitment/use-create-job-posting-dialog"
import { getPostingChannelLabel } from "@/hooks/recruitment/use-job-postings-management"
import { useLocale } from "@/hooks/use-locale"
import type { IJobRequisition } from "@/types/recruitment.types"

import { FileSpreadsheet, KeyRound } from "lucide-react"

import { JobPostingOAuthNotice } from "./JobPostingOAuthNotice"
import { JobPostingSchemaPreview } from "./JobPostingSchemaPreview"

/** Props for the create job posting modal dialog. */
export interface ICreateJobPostingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobRequisitions?: IJobRequisition[]
  initialRequisitionId?: string
}

/**
 * Renders the job posting creation dialog.
 * UI only; requisition loading, OAuth filtering, and submission live in `useCreateJobPostingDialog`.
 *
 * @param props - Dialog open state, visibility callback, and optional requisition context.
 */
export function CreateJobPostingDialog({
  open,
  onOpenChange,
  jobRequisitions,
  initialRequisitionId,
}: ICreateJobPostingDialogProps) {
  const { t, locale } = useLocale()
  const {
    requisitions,
    isLoadingRequisitions,
    isLoadingOAuthAccounts,
    requisitionId,
    setRequisitionId,
    channel,
    setChannel,
    oauthAccountId,
    setOauthAccountId,
    filteredOAuthAccounts,
    fields,
    fieldError,
    isPending,
    handleSubmit,
  } = useCreateJobPostingDialog({
    onOpenChange,
    jobRequisitions,
    initialRequisitionId,
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl rounded-xl border-border bg-background">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-foreground flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary shrink-0" />
            {t("recruitment:postingsIntake.createPostingDialog.title")}
          </DialogTitle>
          <DialogDescription>
            {t("recruitment:postingsIntake.createPostingDialog.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-2">
          <div className="grid gap-2">
            <Label className="text-sm font-medium text-foreground">
              {t("recruitment:postingsIntake.createPostingDialog.requisitionLabel")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            {!jobRequisitions && isLoadingRequisitions ? (
              <Skeleton className="h-10 w-full rounded-full" />
            ) : (
              <Select value={requisitionId} onValueChange={setRequisitionId}>
                <SelectTrigger className="h-10 w-full rounded-full border-border bg-background px-4 text-sm">
                  <SelectValue
                    placeholder={t(
                      "recruitment:postingsIntake.createPostingDialog.requisitionPlaceholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border">
                  {requisitions.map((req) => (
                    <SelectItem key={req.id} value={req.id}>
                      <span className="font-semibold text-primary">{req.code}</span>
                      <span className="mx-1.5 text-muted-foreground">·</span>
                      <span>{req.title}</span>
                      <span className="mx-1.5 text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">{req.department}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label className="text-sm font-medium text-foreground">
                {t("recruitment:postingsIntake.createPostingDialog.channelLabel")}{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </Label>
              <Select value={channel} onValueChange={setChannel}>
                <SelectTrigger className="h-10 w-full rounded-full border-border bg-background px-4 text-sm">
                  <SelectValue
                    placeholder={t(
                      "recruitment:postingsIntake.createPostingDialog.channelPlaceholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border">
                  {POSTING_CHANNELS.map((ch) => (
                    <SelectItem
                      key={ch.value}
                      value={ch.value}
                      disabled={ch.value !== "GOOGLE_FORM"}
                    >
                      <div className="flex items-center justify-between w-full gap-2">
                        <span>{getPostingChannelLabel(ch.value, locale)}</span>
                        {ch.value !== "GOOGLE_FORM" && (
                          <span className="text-[10px] text-muted-foreground">
                            {t("recruitment:postingsIntake.createPostingDialog.comingSoon")}
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label className="text-sm font-medium text-foreground">
                {t("recruitment:postingsIntake.createPostingDialog.oauthAccountLabel")}
              </Label>
              {isLoadingOAuthAccounts ? (
                <Skeleton className="h-10 w-full rounded-full" />
              ) : (
                <Select value={oauthAccountId} onValueChange={setOauthAccountId}>
                  <SelectTrigger className="h-10 w-full rounded-full border-border bg-background px-4 text-sm">
                    <SelectValue
                      placeholder={
                        filteredOAuthAccounts.length > 0
                          ? t(
                              "recruitment:postingsIntake.createPostingDialog.oauthAccountPlaceholder",
                            )
                          : t(
                              "recruitment:postingsIntake.createPostingDialog.noOAuthAccountPlaceholder",
                            )
                      }
                    />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border">
                    {filteredOAuthAccounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        <div className="flex items-center gap-2">
                          <KeyRound className="h-3.5 w-3.5 text-primary shrink-0" />
                          <span className="font-medium">{acc.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>

          <JobPostingOAuthNotice
            isLoadingOAuthAccounts={isLoadingOAuthAccounts}
            channel={channel}
            filteredOAuthAccounts={filteredOAuthAccounts}
            onOpenChange={onOpenChange}
          />

          <JobPostingSchemaPreview fields={fields} fieldError={fieldError} />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            className="rounded-full border-border text-foreground hover:bg-muted"
            onClick={() => onOpenChange(false)}
          >
            {t("recruitment:postingsIntake.createPostingDialog.cancel")}
          </Button>
          <Button
            className="rounded-full"
            onClick={handleSubmit}
            disabled={!requisitionId || Boolean(fieldError) || isPending}
          >
            {isPending
              ? t("recruitment:postingsIntake.createPostingDialog.saving")
              : t("recruitment:postingsIntake.createPostingDialog.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
