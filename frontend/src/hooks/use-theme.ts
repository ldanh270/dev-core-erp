import { SYSTEM_CONFIG } from "@/config/system.config"
import { THEME, type Theme } from "@/config/theme.config.ts"

import { useEffect, useState } from "react"

/**
 * Manages dark/light theme preference persisted in localStorage
 * and synchronizes the `.dark` class on the document root element.
 *
 * @returns Current theme value, toggle handler, and `isDark` boolean flag.
 */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return THEME.LIGHT
    const stored = localStorage.getItem(SYSTEM_CONFIG.STORAGE_KEYS.THEME) as Theme | null
    if (stored === THEME.DARK || stored === THEME.LIGHT) return stored
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? THEME.DARK : THEME.LIGHT
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === THEME.DARK) {
      root.classList.add(THEME.DARK)
    } else {
      root.classList.remove(THEME.DARK)
    }
    localStorage.setItem(SYSTEM_CONFIG.STORAGE_KEYS.THEME, theme)
  }, [theme])

  const toggleTheme = () => {
    setThemeState((t) => (t === THEME.DARK ? THEME.LIGHT : THEME.DARK))
  }
  return { theme, toggleTheme, isDark: theme === THEME.DARK }
}
