import { PageCard, SectionHeader } from "@/components/common"
import { Button } from "@/components/ui/button"
import { APPLICANT_IMPORT_MAX_FILE_SIZE_LABEL } from "@/config/entities/recruitment.config"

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
  return (
    <PageCard>
      <SectionHeader
        title="Import Excel / CSV"
        description="Đọc sheet đầu tiên, dòng đầu là tiêu đề cột."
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
        Chọn file Excel / CSV
      </Button>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Hỗ trợ CSV, XLSX, XLS tối đa {APPLICANT_IMPORT_MAX_FILE_SIZE_LABEL}. Cột bắt buộc:{" "}
        <span className="font-mono">fullName, email</span>. Tùy chọn:{" "}
        <span className="font-mono">phone, cvUrl, notes</span>.
      </p>
    </PageCard>
  )
}
