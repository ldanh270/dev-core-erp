import { PageCard, SectionHeader } from "@/components/common"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { TYPOGRAPHY } from "@/config/typography.config"
import {
  SOURCE_OPTION_KEYS,
  getApplicantSourceLabel,
} from "@/hooks/recruitment/use-applicant-intake"
import { getPostingChannelLabel } from "@/hooks/recruitment/use-job-postings-management"
import { useLocale } from "@/hooks/use-locale"
import type { IJobPosting, IJobRequisition } from "@/types/recruitment.types"

/** Props accepted by `ApplicantIntakeSourceCard`. */
export interface IApplicantIntakeSourceCardProps {
  requisitionId: string
  postingId: string
  source: string
  requisitions: IJobRequisition[]
  postings: IJobPosting[]
  isLoadingRequisitions: boolean
  isLoadingPostings: boolean
  onRequisitionChange: (value: string) => void
  onPostingChange: (value: string) => void
  onSourceChange: (value: string) => void
}

/** Pure UI presenter rendering requisition and posting channel selectors. */
export function ApplicantIntakeSourceCard({
  requisitionId,
  postingId,
  source,
  requisitions,
  postings,
  isLoadingRequisitions,
  isLoadingPostings,
  onRequisitionChange,
  onPostingChange,
  onSourceChange,
}: IApplicantIntakeSourceCardProps) {
  const { t, locale } = useLocale()

  return (
    <PageCard className="min-w-0">
      <SectionHeader
        title={t("recruitment:postingsIntake.applicantIntake.sourceCard.title")}
        description={t("recruitment:postingsIntake.applicantIntake.sourceCard.description")}
      />
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid gap-2">
          <Label className={TYPOGRAPHY.FORM_LABEL}>
            {t("recruitment:postingsIntake.applicantIntake.sourceCard.requisitionLabel")}
          </Label>
          {isLoadingRequisitions ? (
            <Skeleton className="h-10 w-full rounded-full" />
          ) : (
            <Select value={requisitionId} onValueChange={onRequisitionChange}>
              <SelectTrigger className="w-full rounded-full">
                <SelectValue
                  placeholder={t(
                    "recruitment:postingsIntake.applicantIntake.sourceCard.requisitionPlaceholder",
                  )}
                />
              </SelectTrigger>
              <SelectContent>
                {requisitions.map((req) => (
                  <SelectItem key={req.id} value={req.id}>
                    {req.title} · {req.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="grid gap-2">
          <Label className={TYPOGRAPHY.FORM_LABEL}>
            {t("recruitment:postingsIntake.applicantIntake.sourceCard.postingLabel")}
          </Label>
          {isLoadingPostings ? (
            <Skeleton className="h-10 w-full rounded-full" />
          ) : (
            <Select value={postingId} onValueChange={onPostingChange}>
              <SelectTrigger className="w-full rounded-full">
                <SelectValue
                  placeholder={t(
                    "recruitment:postingsIntake.applicantIntake.sourceCard.postingPlaceholder",
                  )}
                />
              </SelectTrigger>
              <SelectContent>
                {postings.map((posting) => (
                  <SelectItem key={posting.id} value={posting.id}>
                    {getPostingChannelLabel(posting.channel, locale)} · {posting.sourceCode}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="grid gap-2 md:col-span-2">
          <Label className={TYPOGRAPHY.FORM_LABEL}>
            {t("recruitment:postingsIntake.applicantIntake.sourceCard.sourceLabel")}
          </Label>
          <Select value={source} onValueChange={onSourceChange} disabled={Boolean(postingId)}>
            <SelectTrigger className="w-full rounded-full">
              <SelectValue
                placeholder={t(
                  "recruitment:postingsIntake.applicantIntake.sourceCard.sourcePlaceholder",
                )}
              />
            </SelectTrigger>
            <SelectContent>
              {SOURCE_OPTION_KEYS.map((value) => (
                <SelectItem key={value} value={value}>
                  {getApplicantSourceLabel(value, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className={TYPOGRAPHY.FORM_HELPER}>
            {t("recruitment:postingsIntake.applicantIntake.sourceCard.sourceHelper")}
          </p>
        </div>
      </div>
    </PageCard>
  )
}
