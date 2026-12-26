import { AuthorizationUnavailable } from "@/components/auth/AuthorizationUnavailable"
import { API_ENDPOINTS } from "@/config/api.config"
import { AUTHORIZATION_STATUS } from "@/config/entities/auth.config"
import { ROUTES } from "@/config/routes.config"
import { HTTP_STATUS } from "@/config/system.config"
import apiClient from "@/lib/api-client"
import { useAuthStore } from "@/store/auth-store"

import type { ReactNode } from "react"
import { useEffect } from "react"

import axios from "axios"
import { Navigate } from "react-router-dom"

/** Props accepted by `ProtectedRoute`. */
interface IProtectedRouteProps {
  children: ReactNode
  requiredPermissions?: string[]
  anyPermissions?: string[]
  requiredRoles?: string[]
}

/**
 * Route guard that revalidates session authorization from `/auth/me` before rendering
 * protected pages, enforcing optional RBAC permission and role requirements.
 */
export const ProtectedRoute = ({
  children,
  requiredPermissions,
  anyPermissions,
  requiredRoles,
}: IProtectedRouteProps) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const user = useAuthStore((state) => state.user)
  const setAuth = useAuthStore((state) => state.setAuth)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const authorizationStatus = useAuthStore((state) => state.authorizationStatus)
  const beginAuthorization = useAuthStore((state) => state.beginAuthorization)
  const failAuthorization = useAuthStore((state) => state.failAuthorization)
  const retryAuthorization = useAuthStore((state) => state.retryAuthorization)

  useEffect(() => {
    if (authorizationStatus !== AUTHORIZATION_STATUS.IDLE) return
    beginAuthorization()

    // Refresh persisted authorization before any route guard trusts cached roles or permissions.
    void apiClient
      .get(API_ENDPOINTS.AUTH.ME)
      .then((res) => {
        setAuth(res.data.data.employee)
      })
      .catch((error: unknown) => {
        const status = axios.isAxiosError(error) ? error.response?.status : null
        // Only confirmed rejection expires identity; outages remain retryable and fail closed.
        if (status === HTTP_STATUS.UNAUTHORIZED || status === HTTP_STATUS.FORBIDDEN) {
          clearAuth()
          return
        }
        failAuthorization()
      })
  }, [authorizationStatus, beginAuthorization, clearAuth, failAuthorization, setAuth])

  const hasPermission =
    (!requiredPermissions ||
      !user ||
      requiredPermissions.every((p) => user.permissions?.includes(p))) &&
    (!anyPermissions || !user || anyPermissions.some((p) => user.permissions?.includes(p)))
  const hasRole =
    !requiredRoles || !user || requiredRoles.some((role) => user.roles?.includes(role))

  return authorizationStatus === AUTHORIZATION_STATUS.ERROR ? (
    <AuthorizationUnavailable onRetry={retryAuthorization} />
  ) : authorizationStatus !== AUTHORIZATION_STATUS.READY ? (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="size-12  animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  ) : !isAuthenticated ? (
    <Navigate to={ROUTES.AUTH.LOGIN} replace />
  ) : !hasPermission || !hasRole ? (
    <Navigate to={ROUTES.DASHBOARD} replace />
  ) : (
    <>{children}</>
  )
}
