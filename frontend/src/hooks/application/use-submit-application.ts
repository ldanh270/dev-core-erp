import { APPLICATION_MESSAGES } from "@/config/messages/application.message"
import { HTTP_STATUS } from "@/config/system.config"
import { type ISubmitApplicationDTO, applicationApi } from "@/lib/api/application.api"
import { toast } from "@/lib/toast"
import { normalizeApiError } from "@/utils/error-helper"

import { useState } from "react"

const { ERRORS, SUCCESS } = APPLICATION_MESSAGES

/** Return shape of `useSubmitApplication`. */
interface IUseSubmitApplicationReturn {
  isSubmitting: boolean
  submitApplication: (dto: ISubmitApplicationDTO) => Promise<boolean>
  submitBulkApplications: (forms: ISubmitApplicationDTO[]) => Promise<boolean>
}

const notifySubmissionError = (error: unknown, fallbackMessage: string) => {
  const apiError = normalizeApiError(error)
  if (apiError.isCanceled) return

  if (apiError.isNetworkError) {
    toast.error(ERRORS.SERVER_CONNECTION_FAILED)
    return
  }

  if (apiError.status === HTTP_STATUS.UNAUTHORIZED) {
    toast.error(ERRORS.SESSION_EXPIRED)
    return
  }

  toast.error(apiError.message || fallbackMessage)
}

/**
 * Handles single and bulk application submission requests with normalized error alerts.
 *
 * @returns Loading indicator and async submit handlers returning `true` on success.
 */
export function useSubmitApplication(): IUseSubmitApplicationReturn {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submitApplication = async (dto: ISubmitApplicationDTO): Promise<boolean> => {
    setIsSubmitting(true)
    try {
      await applicationApi.submit(dto)
      toast.success(SUCCESS.SUBMIT_SINGLE)
      return true
    } catch (error: unknown) {
      notifySubmissionError(error, ERRORS.SUBMIT_FAILED)
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitBulkApplications = async (forms: ISubmitApplicationDTO[]): Promise<boolean> => {
    setIsSubmitting(true)
    try {
      await applicationApi.submitBulk(forms)
      toast.success(SUCCESS.SUBMIT_BULK(forms.length))
      return true
    } catch (error: unknown) {
      notifySubmissionError(error, ERRORS.BULK_SUBMIT_FAILED)
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  return { isSubmitting, submitApplication, submitBulkApplications }
}
