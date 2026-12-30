import { REQUISITION_STATUS } from "@/config/entities/recruitment.config"
import {
  useCreateJobPosting,
  useOAuthAccounts,
  useRequisitions,
} from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import type { IJobRequisition, IRecruitmentFormField } from "@/types/recruitment.types"

import { useCallback, useEffect, useMemo, useState } from "react"

// eslint-disable-next-line security/detect-unsafe-regex -- linear-time anchored snake_case validation bounded to <=50 chars
const FIELD_KEY_PATTERN = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/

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
  const { t } = useLocale()
  const create = useCreateJobPosting()
  const { data: reqData, isLoading: isLoadingRequisitions } = useRequisitions({
    status: REQUISITION_STATUS.APPROVED,
  })
  const { data: oauthAccounts = [], isLoading: isLoadingOAuthAccounts } = useOAuthAccounts()

  const requisitions = useMemo(() => {
    const list = jobRequisitions ?? reqData?.data ?? []
    return list.filter(
      (req) => req.status === REQUISITION_STATUS.APPROVED || req.id === initialRequisitionId,
    )
  }, [jobRequisitions, reqData, initialRequisitionId])

  const [requisitionId, setRequisitionId] = useState(initialRequisitionId ?? "")
  const [channel, setChannel] = useState("google_form")
  const [oauthAccountId, setOauthAccountId] = useState<string>("")

  const defaultFields = useMemo<IRecruitmentFormField[]>(
    () => [
      {
        key: "full_name",
        label: t("recruitment:postingsIntake.defaultFields.fullName"),
        type: "SHORT_TEXT",
        required: true,
      },
      {
        key: "email",
        label: t("recruitment:postingsIntake.defaultFields.email"),
        type: "SHORT_TEXT",
        required: true,
      },
      {
        key: "phone",
        label: t("recruitment:postingsIntake.defaultFields.phone"),
        type: "SHORT_TEXT",
        required: false,
      },
      {
        key: "cv_url",
        label: t("recruitment:postingsIntake.defaultFields.cvUrl"),
        type: "SHORT_TEXT",
        required: false,
      },
    ],
    [t],
  )

  const selectedRequisition = useMemo(
    () => requisitions.find((item) => item.id === requisitionId),
    [requisitions, requisitionId],
  )
  const fields = selectedRequisition?.candidateFields?.length
    ? selectedRequisition.candidateFields
    : defaultFields

  const fieldError = useMemo(() => {
    if (fields.some((field) => !field.label.trim())) {
      return t("recruitment:postingsIntake.createPostingDialog.validation.missingLabel")
    }
    if (fields.some((field) => !FIELD_KEY_PATTERN.test(field.key) || field.key.length > 50)) {
      return t("recruitment:postingsIntake.createPostingDialog.validation.invalidKey")
    }
    if (new Set(fields.map((field) => field.key)).size !== fields.length) {
      return t("recruitment:postingsIntake.createPostingDialog.validation.duplicateKey")
    }
    return null
  }, [fields, t])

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
