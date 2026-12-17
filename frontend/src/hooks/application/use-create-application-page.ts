import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { ROUTES } from "@/config/routes.config"
import { useCreateApplicationForm } from "@/hooks/application/use-create-application-form"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"
import { useAuthStore } from "@/store/auth-store"

import { useCallback, useMemo } from "react"

import { useParams } from "react-router-dom"

function resolveApplicationTypeLabel(type: string, t: ReturnType<typeof useLocale>["t"]): string {
  switch (type.toUpperCase()) {
    case APPLICATION_TYPES.LEAVE.LABEL:
      return t("application:types.leave")
    case APPLICATION_TYPES.OVERTIME.LABEL:
      return t("application:types.overtime")
    case APPLICATION_TYPES.WORK_FROM_HOME.LABEL:
      return t("application:types.workFromHome")
    case APPLICATION_TYPES.SHIFT_SWAP.LABEL:
      return t("application:types.shiftSwap")
    case "BUSINESS_TRIP":
      return t("application:types.businessTrip")
    case APPLICATION_TYPES.LATE_EARLY.LABEL:
      return t("application:types.lateEarly")
    case APPLICATION_TYPES.REGIME.LABEL:
      return t("application:types.regime")
    case APPLICATION_TYPES.RESIGNATION.LABEL:
      return t("application:types.resignation")
    case APPLICATION_TYPES.FORGOT_CARD.LABEL:
      return t("application:types.forgotCard")
    case APPLICATION_TYPES.RECRUITMENT.LABEL:
      return t("application:types.recruitment")
    default:
      return t("application:types.generic")
  }
}

/**
 * Page-level hook for `CreateApplicationPage` combining route params, auth user,
 * application type label resolution, and form submission handlers.
 *
 * @returns Application form state, derived labels, user context, and navigation/submit handlers.
 */
export function useCreateApplicationPage() {
  const { t } = useLocale()
  const { type = "leave" } = useParams<{ type?: string }>()
  const { user } = useAuthStore()
  const formState = useCreateApplicationForm(type)

  const typeLabel = useMemo(() => resolveApplicationTypeLabel(type, t), [t, type])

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
