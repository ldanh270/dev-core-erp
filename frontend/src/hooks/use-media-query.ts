import { useEffect, useState } from "react"

/**
 * Subscribes to a CSS media query via `window.matchMedia` and returns its live match state.
 *
 * @param query - Valid CSS media query string (e.g. `"(min-width: 768px)"`).
 * @returns `true` while the viewport satisfies `query`.
 */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === "undefined") return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    if (typeof window === "undefined") return
    const mql = window.matchMedia(query)
    const onChange = () => {
      setMatches(mql.matches)
    }
    onChange()
    mql.addEventListener("change", onChange)
    return () => {
      mql.removeEventListener("change", onChange)
    }
  }, [query])

  return matches
}
