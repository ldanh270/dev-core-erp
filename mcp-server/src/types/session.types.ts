/** Authenticated user credentials and identity cached for an MCP session. */
export interface IAuthInfo {
  jwt: string
  role: string
  employeeId: string
  cookies?: string[]
}

/** Active MCP session entry extending auth credentials with an epoch expiry timestamp in ms. */
export interface ISessionData extends IAuthInfo {
  expiresAt: number
}
