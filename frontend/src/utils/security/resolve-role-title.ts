import { ROLE_LABELS } from "@/config/entities/employee.config"

/**
 * Resolves a human-readable localized title for a role code, falling back to the raw code.
 */
export function resolveRoleTitle(roleName: string): string {
  const localized = Reflect.get(ROLE_LABELS, roleName)
  return typeof localized === "string" ? localized : roleName
}
