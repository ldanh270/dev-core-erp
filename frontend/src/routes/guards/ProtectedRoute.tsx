import { AuthorizationUnavailable } from "@/components/auth/AuthorizationUnavailable"
import { AUTHORIZATION_STATUS } from "@/config/entities/auth.config"
import { ROUTES } from "@/config/routes.config"
import { useProtectedRouteGuard } from "@/hooks/auth/use-protected-route-guard"

import type { ReactNode } from "react"

import { Navigate } from "react-router-dom"

/** Props accepted by `ProtectedRoute`. */
interface IProtectedRouteProps {
  children: ReactNode
  requiredPermissions?: string[]
  anyPermissions?: string[]
  requiredRoles?: string[]
}

/**
 * Route guard rendering protected pages once session authorization and RBAC checks succeed.
 * UI only; session revalidation and access evaluation live in `useProtectedRouteGuard`.
 */
export const ProtectedRoute = ({
  children,
  requiredPermissions,
  anyPermissions,
  requiredRoles,
}: IProtectedRouteProps) => {
  const { isAuthenticated, authorizationStatus, hasAccess, retryAuthorization } =
    useProtectedRouteGuard({ requiredPermissions, anyPermissions, requiredRoles })

  return authorizationStatus === AUTHORIZATION_STATUS.ERROR ? (
    <AuthorizationUnavailable onRetry={retryAuthorization} />
  ) : authorizationStatus !== AUTHORIZATION_STATUS.READY ? (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="size-12  animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  ) : !isAuthenticated ? (
    <Navigate to={ROUTES.AUTH.LOGIN} replace />
  ) : !hasAccess ? (
    <Navigate to={ROUTES.DASHBOARD} replace />
  ) : (
    <>{children}</>
  )
}
