import { PageCard, SectionHeader } from "@/components/common"
import { ResultMetric } from "@/components/features/recruitment/ResultMetric"
import type { IApplicantImportResult } from "@/types/recruitment.types"

/** Props accepted by `ApplicantIntakeResultCard`. */
export interface IApplicantIntakeResultCardProps {
  result: IApplicantImportResult
}

/** Pure UI presenter rendering batch applicant import outcome metrics and error lists. */
export function ApplicantIntakeResultCard({ result }: IApplicantIntakeResultCardProps) {
  return (
    <PageCard>
      <SectionHeader title="Kết quả import" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <ResultMetric label="Tổng" value={result.total} />
        <ResultMetric label="Application mới" value={result.applicationsCreated} />
        <ResultMetric label="Candidate mới" value={result.candidatesCreated} />
        <ResultMetric label="Candidate đã match" value={result.candidatesMatched} />
        <ResultMetric label="Lỗi" value={result.failed} />
      </div>
      {result.errors.length > 0 && (
        <ul className="mt-4 text-sm text-destructive">
          {result.errors.map((error) => (
            <li key={`${error.row}-${error.message}`}>
              Dòng {error.row}: {error.message}
            </li>
          ))}
        </ul>
      )}
    </PageCard>
  )
}
