import { useCreateOffer } from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { useEffect, useState } from "react"

/** Supported employment type options and their i18n keys for offer creation. */
export const OFFER_EMPLOYMENT_TYPES = [
  ["full_time", "recruitment:interviewsOffers.createOfferDialog.employmentTypes.fullTime"],
  ["part_time", "recruitment:interviewsOffers.createOfferDialog.employmentTypes.partTime"],
  ["contractor", "recruitment:interviewsOffers.createOfferDialog.employmentTypes.contractor"],
  ["intern", "recruitment:interviewsOffers.createOfferDialog.employmentTypes.intern"],
] as const

/** Input options for `useCreateOfferDialog`. */
export interface IUseCreateOfferDialogOptions {
  applications: IKanbanApplication[]
  defaultApplicationId?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: () => void
}

/**
 * Manages candidate selection, default salary prefill, reset-on-close behavior,
 * and offer creation mutation for `CreateOfferDialog`.
 *
 * @param options - Candidate application pool, optional locked application ID, dialog visibility, and callbacks.
 * @returns Translation helper, controlled form fields, resolved application, submission state, and handlers.
 */
export function useCreateOfferDialog({
  applications,
  defaultApplicationId,
  open,
  onOpenChange,
  onCreated,
}: IUseCreateOfferDialogOptions) {
  const { t } = useLocale()
  const [applicationId, setApplicationId] = useState("")
  const [salary, setSalary] = useState("")
  const [startDate, setStartDate] = useState("")
  const [employmentType, setEmploymentType] = useState("full_time")
  const createOffer = useCreateOffer()
  const application = applications.find((item) => item.id === applicationId)

  const isCandidateLocked = applications.length === 1 || Boolean(defaultApplicationId)

  useEffect(() => {
    if (open) {
      const selectedId =
        defaultApplicationId || (applications.length === 1 ? applications[0].id : "")
      if (selectedId) {
        setApplicationId(selectedId)
      }
    }
  }, [open, defaultApplicationId, applications])

  useEffect(() => {
    if (application) {
      setSalary(String(application.requisition.salaryMin ?? ""))
    }
  }, [application])

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setApplicationId("")
      setSalary("")
      setStartDate("")
      setEmploymentType("full_time")
    }
    onOpenChange(nextOpen)
  }

  const handleSubmit = () => {
    if (!application || !salary || !startDate) return
    createOffer.mutate(
      {
        applicationId: application.id,
        offeredSalary: Number(salary),
        currency: "VND",
        startDate: new Date(startDate).toISOString(),
        jobTitle: application.requisition.title,
        department: application.requisition.department,
        employmentType,
      },
      {
        onSuccess: () => {
          onCreated()
          handleOpenChange(false)
        },
      },
    )
  }

  const canSubmit =
    Boolean(application) && Boolean(salary) && Boolean(startDate) && !createOffer.isPending

  return {
    t,
    application,
    applicationId,
    setApplicationId,
    salary,
    setSalary,
    startDate,
    setStartDate,
    employmentType,
    setEmploymentType,
    isCandidateLocked,
    isPending: createOffer.isPending,
    canSubmit,
    handleOpenChange,
    handleSubmit,
  }
}
