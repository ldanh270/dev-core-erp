import { PageCard, SectionHeader } from "@/components/common"
import { Button } from "@/components/ui/button"
import { APPLICANT_IMPORT_MAX_FILE_SIZE_LABEL } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"

import type { RefObject } from "react"

import { FileSpreadsheet } from "lucide-react"

/** Props accepted by `ApplicantIntakeFileUploadCard`. */
export interface IApplicantIntakeFileUploadCardProps {
  fileRef: RefObject<HTMLInputElement | null>
  onFileSelect: (file?: File) => void
}

/** Pure UI presenter rendering file upload dropzone and format instructions. */
export function ApplicantIntakeFileUploadCard({
  fileRef,
  onFileSelect,
}: IApplicantIntakeFileUploadCardProps) {
  const { t } = useLocale()

  return (
    <PageCard>
      <SectionHeader
        title={t("recruitment:postingsIntake.applicantIntake.fileUpload.title")}
        description={t("recruitment:postingsIntake.applicantIntake.fileUpload.description")}
      />
      <input
        ref={fileRef}
        type="file"
        accept=".csv,.xlsx,.xls,text/csv"
        className="hidden"
        onChange={(event) => {
          onFileSelect(event.target.files?.[0])
        }}
      />
      <Button
        variant="outline"
        className="w-full rounded-full"
        onClick={() => fileRef.current?.click()}
      >
        <FileSpreadsheet className="mr-2 h-4 w-4" />
        {t("recruitment:postingsIntake.applicantIntake.fileUpload.selectButton")}
      </Button>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        {t("recruitment:postingsIntake.applicantIntake.fileUpload.helperPrefix", {
          maxSize: APPLICANT_IMPORT_MAX_FILE_SIZE_LABEL,
        })}{" "}
        <span className="font-mono">fullName, email</span>.{" "}
        {t("recruitment:postingsIntake.applicantIntake.fileUpload.helperOptional")}{" "}
        <span className="font-mono">phone, cvUrl, notes</span>.
      </p>
    </PageCard>
  )
}
