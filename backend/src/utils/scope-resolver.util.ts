import type { IAuthorizationContext } from "@/types/employee.types.ts"

/** Hierarchical data visibility scopes resolved from permission codes. */
export const PERMISSION_SCOPE = {
  ALL: "ALL",
  SUBORDINATES: "SUBORDINATES",
  OWN: "OWN",
  NONE: "NONE",
} as const

export type PermissionScope = (typeof PERMISSION_SCOPE)[keyof typeof PERMISSION_SCOPE]

/** Optional explicit permission code overrides when resolving a domain scope. */
export interface IResolveScopeCodes {
  all?: string
  subordinates?: string
  own?: string
}

/**
 * Resolves the highest effective access scope (`ALL → SUBORDINATES → OWN → NONE`)
 * for an authenticated employee from their granted permission set.
 *
 * @param authContext - Effective permissions resolved for the caller.
 * @param baseCodeOrMap - Base permission prefix (e.g. `"leave.balance.read"`) or explicit tier codes.
 * @returns Effective `PermissionScope` tier.
 */
export function resolvePermissionScope(
  authContext: Pick<IAuthorizationContext, "permissions">,
  baseCodeOrMap: string | IResolveScopeCodes,
): PermissionScope {
  const codes: IResolveScopeCodes =
    typeof baseCodeOrMap === "string"
      ? {
          all: `${baseCodeOrMap}.all`,
          subordinates: `${baseCodeOrMap}.subordinates`,
          own: baseCodeOrMap,
        }
      : baseCodeOrMap

  if (codes.all && authContext.permissions.has(codes.all)) {
    return PERMISSION_SCOPE.ALL
  }
  if (codes.subordinates && authContext.permissions.has(codes.subordinates)) {
    return PERMISSION_SCOPE.SUBORDINATES
  }
  if (codes.own && authContext.permissions.has(codes.own)) {
    return PERMISSION_SCOPE.OWN
  }
  return PERMISSION_SCOPE.NONE
}
