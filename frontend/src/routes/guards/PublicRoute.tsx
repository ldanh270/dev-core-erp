import { ROUTES } from "@/config/routes.config"
import { usePublicRouteGuard } from "@/hooks/auth/use-public-route-guard"

import type { ReactNode } from "react"

import { Navigate } from "react-router-dom"

/** Props accepted by `PublicRoute`. */
interface IPublicRouteProps {
  children: ReactNode
}

/**
 * Guest-only route guard (login, reset password) redirecting authenticated users to the dashboard.
 * UI only; session verification lives in `usePublicRouteGuard`.
 */
export const PublicRoute = ({ children }: IPublicRouteProps) => {
  const { isCheckingSession, hasValidSession } = usePublicRouteGuard()

  return isCheckingSession ? (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="size-12  animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  ) : hasValidSession ? (
    <Navigate to={ROUTES.DASHBOARD} replace />
  ) : (
    <>{children}</>
  )
}
