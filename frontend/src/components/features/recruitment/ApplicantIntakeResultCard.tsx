import { PageCard, SectionHeader } from "@/components/common"
import { ResultMetric } from "@/components/features/recruitment/ResultMetric"
import { useLocale } from "@/hooks/use-locale"
import type { IApplicantImportResult } from "@/types/recruitment.types"

/** Props accepted by `ApplicantIntakeResultCard`. */
export interface IApplicantIntakeResultCardProps {
  result: IApplicantImportResult
}

/** Pure UI presenter rendering batch applicant import outcome metrics and error lists. */
export function ApplicantIntakeResultCard({ result }: IApplicantIntakeResultCardProps) {
  const { t } = useLocale()

  return (
    <PageCard>
      <SectionHeader title={t("recruitment:postingsIntake.applicantIntake.result.title")} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <ResultMetric
          label={t("recruitment:postingsIntake.applicantIntake.result.metrics.total")}
          value={result.total}
        />
        <ResultMetric
          label={t("recruitment:postingsIntake.applicantIntake.result.metrics.applicationsCreated")}
          value={result.applicationsCreated}
        />
        <ResultMetric
          label={t("recruitment:postingsIntake.applicantIntake.result.metrics.candidatesCreated")}
          value={result.candidatesCreated}
        />
        <ResultMetric
          label={t("recruitment:postingsIntake.applicantIntake.result.metrics.candidatesMatched")}
          value={result.candidatesMatched}
        />
        <ResultMetric
          label={t("recruitment:postingsIntake.applicantIntake.result.metrics.failed")}
          value={result.failed}
        />
      </div>
      {result.errors.length > 0 && (
        <ul className="mt-4 text-sm text-destructive">
          {result.errors.map((error) => (
            <li key={`${error.row}-${error.message}`}>
              {t("recruitment:postingsIntake.applicantIntake.preview.rowError", {
                row: error.row,
                message: error.message,
              })}
            </li>
          ))}
        </ul>
      )}
    </PageCard>
  )
}
