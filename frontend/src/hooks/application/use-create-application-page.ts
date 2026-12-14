import { APPLICATION_TYPE_LABELS } from "@/config/entities/attendance.config"
import { ROUTES } from "@/config/routes.config"
import { useCreateApplicationForm } from "@/hooks/application/use-create-application-form"
import { routerNavigate } from "@/lib/router-navigator"
import { useAuthStore } from "@/store/auth-store"

import { useCallback, useMemo } from "react"

import { useParams } from "react-router-dom"

/**
 * Page-level hook for `CreateApplicationPage` combining route params, auth user,
 * application type label resolution, and form submission handlers.
 *
 * @returns Application form state, derived labels, user context, and navigation/submit handlers.
 */
export function useCreateApplicationPage() {
  const { type = "leave" } = useParams<{ type?: string }>()
  const { user } = useAuthStore()
  const formState = useCreateApplicationForm(type)

  const typeLabel = useMemo(
    () => Object.entries(APPLICATION_TYPE_LABELS).find(([key]) => key === type)?.[1] || "đơn từ",
    [type],
  )

  const handleBack = useCallback(() => {
    routerNavigate(ROUTES.APPLICATION.BASE, { replace: true })
  }, [])

  const { updateForm, handleSubmit } = formState

  const handleUpdatePrimaryForm = useCallback(
    (key: Parameters<typeof updateForm>[1], value: Parameters<typeof updateForm>[2]) => {
      updateForm(0, key, value)
    },
    [updateForm],
  )

  const handleSubmitForm = useCallback(() => {
    void handleSubmit()
  }, [handleSubmit])

  return {
    type,
    typeLabel,
    user,
    ...formState,
    handleBack,
    handleUpdatePrimaryForm,
    handleSubmitForm,
  }
}
