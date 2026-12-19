import { type RefObject, useCallback, useEffect, useRef, useState } from "react"

/** Reactive horizontal scroll state exposed by `useTableHorizontalScroll`. */
export interface ITableHorizontalScrollState {
  scrollContainerRef: RefObject<HTMLDivElement | null>
  isScrolledX: boolean
  canScrollRight: boolean
}

/**
 * Tracks horizontal scroll position and overflow availability on a table scroll container
 * so pinned columns can show scroll-aware elevation and users see right-edge scroll cues.
 *
 * @param layoutKey - Scalar key (e.g. column count or table min-width) that triggers re-measurement on layout changes.
 * @returns Container ref and reactive horizontal scroll boundary flags.
 */
export function useTableHorizontalScroll(layoutKey: number | string): ITableHorizontalScrollState {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const [isScrolledX, setIsScrolledX] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const syncScrollMetrics = useCallback(() => {
    const el = scrollContainerRef.current
    if (!el) return

    const nextScrolledX = el.scrollLeft > 0
    const nextCanScrollRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 1

    setIsScrolledX((prev) => (prev === nextScrolledX ? prev : nextScrolledX))
    setCanScrollRight((prev) => (prev === nextCanScrollRight ? prev : nextCanScrollRight))
  }, [])

  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el) return

    syncScrollMetrics()

    el.addEventListener("scroll", syncScrollMetrics, { passive: true })
    const resizeObserver = new ResizeObserver(syncScrollMetrics)
    resizeObserver.observe(el)

    return () => {
      el.removeEventListener("scroll", syncScrollMetrics)
      resizeObserver.disconnect()
    }
  }, [syncScrollMetrics, layoutKey])

  return {
    scrollContainerRef,
    isScrolledX,
    canScrollRight,
  }
}
