import {
  useCreateJobPosting,
  useOAuthAccounts,
  useRequisitions,
} from "@/hooks/recruitment/use-recruitment-queries"
import type { IJobRequisition, IRecruitmentFormField } from "@/types/recruitment.types"

import { useCallback, useEffect, useMemo, useState } from "react"

const DEFAULT_FIELDS: IRecruitmentFormField[] = [
  { key: "full_name", label: "Họ và tên", type: "SHORT_TEXT", required: true },
  { key: "email", label: "Email", type: "SHORT_TEXT", required: true },
  { key: "phone", label: "Số điện thoại", type: "SHORT_TEXT", required: false },
  { key: "cv_url", label: "Đường dẫn CV", type: "SHORT_TEXT", required: false },
]

// eslint-disable-next-line security/detect-unsafe-regex -- linear-time anchored snake_case validation bounded to <=50 chars
const FIELD_KEY_PATTERN = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/

/**
 * Validates dynamic recruitment form fields for label presence, snake_case format, and uniqueness.
 *
 * @param fields - Candidate intake field definitions from the selected requisition.
 * @returns Validation error message, or `null` when valid.
 */
function getFieldError(fields: IRecruitmentFormField[]): string | null {
  if (fields.some((field) => !field.label.trim())) return "Mỗi field cần có nhãn hiển thị."
  if (fields.some((field) => !FIELD_KEY_PATTERN.test(field.key) || field.key.length > 50)) {
    return "Mã field phải là lower_snake_case và không quá 50 ký tự."
  }
  if (new Set(fields.map((field) => field.key)).size !== fields.length) {
    return "Mã field không được trùng nhau."
  }
  return null
}

/** Options for the create-job-posting dialog hook. */
export interface IUseCreateJobPostingDialogOptions {
  onOpenChange: (open: boolean) => void
  jobRequisitions?: IJobRequisition[]
  initialRequisitionId?: string
}

/**
 * Manages requisition selection, OAuth account filtering, schema validation, and creation mutation
 * for `CreateJobPostingDialog`.
 *
 * @param options - Dialog visibility callback and optional pre-fetched/initial requisition data.
 * @returns Controlled selections, derived candidate fields, validation error, and submit handler.
 */
export function useCreateJobPostingDialog({
  onOpenChange,
  jobRequisitions,
  initialRequisitionId,
}: IUseCreateJobPostingDialogOptions) {
  const create = useCreateJobPosting()
  const { data: reqData, isLoading: isLoadingRequisitions } = useRequisitions({
    status: "APPROVED",
  })
  const { data: oauthAccounts = [], isLoading: isLoadingOAuthAccounts } = useOAuthAccounts()

  const requisitions = useMemo(() => {
    const list = jobRequisitions ?? reqData?.data ?? []
    return list.filter((req) => req.status === "APPROVED" || req.id === initialRequisitionId)
  }, [jobRequisitions, reqData, initialRequisitionId])

  const [requisitionId, setRequisitionId] = useState(initialRequisitionId ?? "")
  const [channel, setChannel] = useState("google_form")
  const [oauthAccountId, setOauthAccountId] = useState<string>("")

  const selectedRequisition = useMemo(
    () => requisitions.find((item) => item.id === requisitionId),
    [requisitions, requisitionId],
  )
  const fields = selectedRequisition?.candidateFields?.length
    ? selectedRequisition.candidateFields
    : DEFAULT_FIELDS

  const fieldError = useMemo(() => getFieldError(fields), [fields])

  const filteredOAuthAccounts = useMemo(
    () => oauthAccounts.filter((acc) => acc.channel === channel),
    [oauthAccounts, channel],
  )

  useEffect(() => {
    if (filteredOAuthAccounts.length > 0 && !oauthAccountId) {
      setOauthAccountId(filteredOAuthAccounts[0].id)
    }
  }, [filteredOAuthAccounts, oauthAccountId])

  const handleSubmit = useCallback(() => {
    if (!requisitionId || fieldError) return
    create.mutate(
      {
        requisitionId,
        channel,
        oauthAccountId: oauthAccountId || undefined,
      },
      {
        onSuccess: () => {
          onOpenChange(false)
        },
      },
    )
  }, [channel, create, fieldError, oauthAccountId, onOpenChange, requisitionId])

  return {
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
    isPending: create.isPending,
    handleSubmit,
  }
}
