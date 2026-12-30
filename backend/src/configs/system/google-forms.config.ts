/** Required OAuth scopes for creating Google Forms and reading candidate responses. */
export const GOOGLE_FORMS_SCOPES = [
  "https://www.googleapis.com/auth/forms.body",
  "https://www.googleapis.com/auth/forms.responses.readonly",
] as const

/** Environment-provided Google Forms OAuth credentials. */
export interface IGoogleFormsConfig {
  clientId: string
  clientSecret: string
  refreshToken: string
}

/**
 * Reads default Google Forms OAuth credentials from environment variables.
 *
 * @returns Credentials tuple when all three env vars are configured, or `null` otherwise.
 */
export function getGoogleFormsConfig(): IGoogleFormsConfig | null {
  const clientId = process.env.GOOGLE_FORMS_CLIENT_ID?.trim()
  const clientSecret = process.env.GOOGLE_FORMS_CLIENT_SECRET?.trim()
  const refreshToken = process.env.GOOGLE_FORMS_REFRESH_TOKEN?.trim()
  if (!clientId || !clientSecret || !refreshToken) return null
  return { clientId, clientSecret, refreshToken }
}
