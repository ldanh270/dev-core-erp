/** Non-persisted authorization bootstrap lifecycle for protected route gating. */
export const AUTHORIZATION_STATUS = {
  IDLE: "IDLE",
  LOADING: "LOADING",
  READY: "READY",
  ERROR: "ERROR",
} as const

export type IAuthorizationStatus = (typeof AUTHORIZATION_STATUS)[keyof typeof AUTHORIZATION_STATUS]
