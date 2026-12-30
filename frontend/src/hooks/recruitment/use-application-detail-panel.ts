import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { applicationApi, interviewApi } from "@/lib/api/recruitment.api"

import { useState } from "react"

import { useQuery, useQueryClient } from "@tanstack/react-query"

/** Input options for `useApplicationDetailPanel`. */
export interface IUseApplicationDetailPanelOptions {
  applicationId: string | null
  open: boolean
}

/**
 * Fetches candidate application details, interview rounds, and notes while
 * coordinating permissions and offer creation dialog state for `ApplicationDetailPanel`.
 *
 * @param options - Active application ID and sheet open flag controlling query activation.
 * @returns Translation helper, fetched entities, loading flags, RBAC flag, and offer modal handlers.
 */
export function useApplicationDetailPanel({
  applicationId,
  open,
}: IUseApplicationDetailPanelOptions) {
  const { t } = useLocale()
  const { hasPermission } = usePermission()
  const canManageInterviews = hasPermission("recruitment.create")
  const [isOfferDialogOpen, setIsOfferDialogOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: application, isLoading } = useQuery({
    queryKey: ["recruitment", "application", applicationId],
    queryFn: () =>
      applicationId
        ? applicationApi.getOne(applicationId)
        : Promise.reject(new Error("No application ID")),
    enabled: Boolean(applicationId) && open,
  })

  const { data: interviews = [], isLoading: isLoadingInterviews } = useQuery({
    queryKey: ["recruitment", "application-interviews", applicationId],
    queryFn: () =>
      applicationId
        ? interviewApi.listByApplication(applicationId)
        : Promise.reject(new Error("No application ID")),
    enabled: Boolean(applicationId) && open,
  })

  const { data: notes = [] } = useQuery({
    queryKey: ["recruitment", "application-notes", applicationId],
    queryFn: () =>
      applicationId
        ? applicationApi.getNotes(applicationId)
        : Promise.reject(new Error("No application ID")),
    enabled: Boolean(applicationId) && open,
  })

  const handleOfferCreated = () => {
    if (!application) return
    void queryClient.invalidateQueries({
      queryKey: ["recruitment", "application", application.id],
    })
  }

  return {
    t,
    application,
    isLoading,
    interviews,
    isLoadingInterviews,
    notes,
    canManageInterviews,
    isOfferDialogOpen,
    setIsOfferDialogOpen,
    handleOfferCreated,
  }
}
