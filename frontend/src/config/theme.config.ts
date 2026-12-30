/** Supported UI theme modes (`LIGHT`, `DARK`, `SYSTEM`) and storage keys. */
export const THEME = {
  LIGHT: "light",
  DARK: "dark",
} as const

export type Theme = "light" | "dark"
