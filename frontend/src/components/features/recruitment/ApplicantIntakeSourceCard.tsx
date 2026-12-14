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
import { POSTING_CHANNELS } from "@/config/entities/recruitment.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { SOURCE_OPTIONS } from "@/hooks/recruitment/use-applicant-intake"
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
  return (
    <PageCard className="min-w-0">
      <SectionHeader
        title="Nguồn hồ sơ"
        description="Chọn Yêu cầu tuyển dụng trước, sau đó chọn bài đăng để tự nhận diện nguồn."
      />
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid gap-2">
          <Label className={TYPOGRAPHY.FORM_LABEL}>Yêu cầu tuyển dụng</Label>
          {isLoadingRequisitions ? (
            <Skeleton className="h-10 w-full rounded-full" />
          ) : (
            <Select value={requisitionId} onValueChange={onRequisitionChange}>
              <SelectTrigger className="w-full rounded-full">
                <SelectValue placeholder="Chọn yêu cầu tuyển dụng" />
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
          <Label className={TYPOGRAPHY.FORM_LABEL}>Điểm đăng tuyển</Label>
          {isLoadingPostings ? (
            <Skeleton className="h-10 w-full rounded-full" />
          ) : (
            <Select value={postingId} onValueChange={onPostingChange}>
              <SelectTrigger className="w-full rounded-full">
                <SelectValue placeholder="Không có / nhập thủ công" />
              </SelectTrigger>
              <SelectContent>
                {postings.map((posting) => (
                  <SelectItem key={posting.id} value={posting.id}>
                    {POSTING_CHANNELS.find((item) => item.value === posting.channel)?.label} ·{" "}
                    {posting.sourceCode}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="grid gap-2 md:col-span-2">
          <Label className={TYPOGRAPHY.FORM_LABEL}>Nguồn Application</Label>
          <Select value={source} onValueChange={onSourceChange} disabled={Boolean(postingId)}>
            <SelectTrigger className="w-full rounded-full">
              <SelectValue placeholder="Chọn nguồn" />
            </SelectTrigger>
            <SelectContent>
              {SOURCE_OPTIONS.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className={TYPOGRAPHY.FORM_HELPER}>
            Khi chọn điểm đăng, nguồn được lấy từ kênh và không thể đổi thủ công.
          </p>
        </div>
      </div>
    </PageCard>
  )
}
