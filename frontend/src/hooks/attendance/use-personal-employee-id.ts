import { useAuthStore } from "@/store/auth-store"

/**
 * Returns the authenticated user's employee ID from the active auth store session.
 *
 * @returns Employee CUID, or `undefined` when unauthenticated or unlinked.
 */
export function usePersonalEmployeeId(): string | undefined {
  const user = useAuthStore((state) => state.user)
  if (!user) return undefined

  return user.personalEmployee?.id ?? user.id
}

/** Returns whether the currently authenticated user account is linked to an active employee profile. */
export function useHasPersonalEmployeeLink(): boolean {
  const user = useAuthStore((state) => state.user)
  return Boolean(user?.personalEmployee?.id)
}
