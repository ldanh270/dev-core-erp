import {
  parseApplicantCsv,
  validateApplicantRows,
} from "@/components/features/recruitment/applicant-import-parser"
import {
  APPLICANT_IMPORT_ALLOWED_FILE_PATTERN,
  APPLICANT_IMPORT_MAX_FILE_SIZE_BYTES,
  APPLICANT_IMPORT_MAX_FILE_SIZE_LABEL,
} from "@/config/entities/recruitment.config"
import {
  useImportApplicants,
  useJobPostings,
  useRequisitions,
} from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { i18n } from "@/i18n"
import type { SupportedLocale } from "@/i18n/i18n.constants"
import { toast } from "@/lib/toast"
import type { IApplicantImportResult } from "@/types/recruitment.types"

import { useCallback, useMemo, useRef, useState } from "react"

export const SOURCE_OPTION_KEYS = [
  "website",
  "linkedin",
  "facebook",
  "google_form",
  "company_website",
  "agency",
  "referral",
  "other",
] as const

/** Returns the localized display label for an applicant intake source key. */
export function getApplicantSourceLabel(value: string, locale?: SupportedLocale): string {
  const lngOptions: { lng?: SupportedLocale } = locale ? { lng: locale } : {}
  switch (value.toLowerCase()) {
    case "website":
      return i18n.t("recruitment:postingsIntake.sources.website", lngOptions)
    case "linkedin":
      return i18n.t("recruitment:postingsIntake.sources.linkedin", lngOptions)
    case "facebook":
      return i18n.t("recruitment:postingsIntake.sources.facebook", lngOptions)
    case "google_form":
      return i18n.t("recruitment:postingsIntake.sources.google_form", lngOptions)
    case "company_website":
      return i18n.t("recruitment:postingsIntake.sources.company_website", lngOptions)
    case "agency":
      return i18n.t("recruitment:postingsIntake.sources.agency", lngOptions)
    case "referral":
      return i18n.t("recruitment:postingsIntake.sources.referral", lngOptions)
    case "other":
      return i18n.t("recruitment:postingsIntake.sources.other", lngOptions)
    default:
      return value
  }
}

/** Orchestrates candidate spreadsheet/CSV upload, client-side row validation, and batch intake submission. */
export function useApplicantIntake() {
  const { t, locale } = useLocale()
  const fileRef = useRef<HTMLInputElement>(null)
  const [requisitionId, setRequisitionId] = useState("")
  const [postingId, setPostingId] = useState("")
  const [source, setSource] = useState("")
  const [rawCsv, setRawCsv] = useState("fullName,email,phone,cvUrl,notes\n")
  const [result, setResult] = useState<IApplicantImportResult>()

  const { data: requisitionsData, isLoading: isLoadingRequisitions } = useRequisitions({
    status: "APPROVED",
  })
  const requisitions = requisitionsData?.data ?? []

  const { data: postings = [], isLoading: isLoadingPostings } = useJobPostings(
    requisitionId || undefined,
  )

  const importApplicants = useImportApplicants()
  const { hasPermission } = usePermission()

  const rows = useMemo(() => parseApplicantCsv(rawCsv), [rawCsv])
  const validationErrors = useMemo(() => validateApplicantRows(rows, locale), [rows, locale])

  const choosePosting = useCallback(
    (value: string) => {
      setPostingId(value)
      const posting = postings.find((item) => item.id === value)
      if (posting) setSource(posting.source)
    },
    [postings],
  )

  const handleRequisitionChange = useCallback((value: string) => {
    setRequisitionId(value)
    setPostingId("")
    setSource("")
  }, [])

  const readFile = useCallback(
    async (file?: File) => {
      if (!file) return
      if (!APPLICANT_IMPORT_ALLOWED_FILE_PATTERN.test(file.name)) {
        toast.error(t("recruitment:postingsIntake.applicantIntake.errors.fileFormatUnsupported"))
        return
      }
      if (file.size > APPLICANT_IMPORT_MAX_FILE_SIZE_BYTES) {
        toast.error(
          t("recruitment:postingsIntake.applicantIntake.errors.fileSizeExceeded", {
            maxSize: APPLICANT_IMPORT_MAX_FILE_SIZE_LABEL,
          }),
        )
        return
      }
      if (/\.(xlsx|xls)$/i.test(file.name)) {
        const XLSX = await import("xlsx")
        const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" })
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
        setRawCsv(XLSX.utils.sheet_to_csv(firstSheet))
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        setRawCsv(String(reader.result ?? ""))
      }
      reader.readAsText(file, "UTF-8")
    },
    [t],
  )

  const submit = useCallback(() => {
    if (!postingId) return
    importApplicants.mutate({ requisitionId, postingId, source, rows }, { onSuccess: setResult })
  }, [postingId, importApplicants, requisitionId, source, rows])

  return {
    fileRef,
    requisitionId,
    postingId,
    source,
    setSource,
    rawCsv,
    setRawCsv,
    result,
    requisitions,
    isLoadingRequisitions,
    postings,
    isLoadingPostings,
    hasPermission,
    rows,
    validationErrors,
    choosePosting,
    handleRequisitionChange,
    readFile,
    submit,
    isImportPending: importApplicants.isPending,
  }
}
