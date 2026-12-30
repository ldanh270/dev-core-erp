/** Single backend route manifest entry used for RBAC route reconciliation diagnostics. */
export interface IRouteManifestEntry {
  name: string
  description?: string
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "ALL"
  path: string
  authRequired: boolean
  permissions: string[] | null
}
