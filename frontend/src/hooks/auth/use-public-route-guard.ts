import { API_BASE_URL, API_ENDPOINTS } from "@/config/api.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useAuthStore } from "@/store/auth-store"

import { useEffect, useState } from "react"

import axios from "axios"

/**
 * Verifies any persisted session cookie on guest-only routes (`/login`, `/reset-password`)
 * so stale client auth is cleared cleanly without bouncing through protected routes.
 *
 * @returns Session check loading flag and whether a valid authenticated session exists.
 */
export function usePublicRouteGuard() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const setAuth = useAuthStore((state) => state.setAuth)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const [isCheckingSession, setIsCheckingSession] = useState(isAuthenticated)
  const [hasValidSession, setHasValidSession] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      setIsCheckingSession(false)
      setHasValidSession(false)
      return
    }

    let isMounted = true

    // Public pages may load with stale persisted auth after a deploy/incognito session.
    // Validate the cookie first so /login does not bounce through ProtectedRoute and show
    // a noisy "session expired" toast before the user actually submits the login form.
    void axios
      .get(`${API_BASE_URL}${API_ENDPOINTS.AUTH.ME}`, { withCredentials: true })
      .then((res) => {
        if (!isMounted) return
        setAuth(res.data.data.employee)
        setHasValidSession(true)
      })
      .catch(() => {
        if (!isMounted) return
        clearAuth()
        localStorage.removeItem(SYSTEM_CONFIG.STORAGE_KEYS.AUTH_STORAGE)
        setHasValidSession(false)
      })
      .finally(() => {
        if (isMounted) setIsCheckingSession(false)
      })

    return () => {
      isMounted = false
    }
  }, [clearAuth, isAuthenticated, setAuth])

  return { isCheckingSession, hasValidSession }
}
