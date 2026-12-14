import { AUTHORIZATION_STATUS, type IAuthorizationStatus } from "@/config/entities/auth.config"
import { SYSTEM_CONFIG } from "@/config/system.config"

import { create } from "zustand"
import { persist } from "zustand/middleware"

/** Authenticated user session summary stored in client auth state. */
export interface IUser {
  id: string
  email: string
  fullName: string
  role?: string
  roles: string[]
  permissions: string[]
  personalEmployeeId?: string | null
  personalEmployee?: {
    id: string
    fullName: string
    email: string
  } | null
}

/** Backward-compatible alias for `IUser`. */
export type User = IUser

/** Zustand store state and actions for authentication and RBAC authorization lifecycle. */
interface IAuthState {
  user: IUser | null
  accessToken: string | null
  isAuthenticated: boolean
  authorizationStatus: IAuthorizationStatus
  beginAuthorization: () => void
  failAuthorization: () => void
  retryAuthorization: () => void
  setAuth: (
    user: Partial<IUser> & { id: string; email: string; fullName: string },
    accessToken?: string,
  ) => void
  clearAuth: () => void
}

/**
 * Zustand store managing client authentication session and live authorization status.
 * Persists identity metadata in localStorage while forcing fresh `/auth/me` verification on reload.
 */
export const useAuthStore = create<IAuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      // Never persisted: every full reload must refresh roles/permissions from /auth/me.
      authorizationStatus: AUTHORIZATION_STATUS.IDLE,
      beginAuthorization: () => set({ authorizationStatus: AUTHORIZATION_STATUS.LOADING }),
      failAuthorization: () => set({ authorizationStatus: AUTHORIZATION_STATUS.ERROR }),
      retryAuthorization: () => set({ authorizationStatus: AUTHORIZATION_STATUS.IDLE }),
      setAuth: (user, accessToken) => {
        const roles = user.roles || (user.role ? [user.role] : [])
        const permissions = user.permissions || []
        set((state) => ({
          user: {
            ...user,
            roles,
            permissions,
          } as IUser,
          accessToken: accessToken ?? state.accessToken,
          isAuthenticated: true,
          authorizationStatus: AUTHORIZATION_STATUS.READY,
        }))
      },
      clearAuth: () => {
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          authorizationStatus: AUTHORIZATION_STATUS.READY,
        })
      },
    }),
    {
      name: SYSTEM_CONFIG.STORAGE_KEYS.AUTH_STORAGE,
      // Never persist bearer tokens in XSS-accessible localStorage; HTTP-only cookies own session auth.
      partialize: ({ user, isAuthenticated }) => ({
        user,
        isAuthenticated,
      }),
    },
  ),
)
