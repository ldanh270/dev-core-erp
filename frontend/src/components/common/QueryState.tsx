import { EmptyState } from "@/components/common/EmptyState"
import { ErrorState } from "@/components/common/ErrorState"
import { Skeleton } from "@/components/ui/skeleton"

import type { ReactNode } from "react"

/** Props for the declarative `QueryState` async boundary component. */
export interface IQueryStateProps<T = unknown> {
  /** Resolved query payload; narrowed automatically when `children` is a render function. */
  data?: T | null
  /** Whether the query is currently loading initial data. */
  isLoading?: boolean
  /** Whether the query failed with an error. */
  isError?: boolean
  /** Optional error object passed to the default `ErrorState`. */
  error?: unknown
  /** Explicit empty flag or predicate evaluated against resolved `data`. */
  isEmpty?: boolean | ((data: NonNullable<T>) => boolean)
  /** Retry handler wired to the default `ErrorState` button. */
  onRetry?: () => void
  /** Custom loading skeleton/spinner; defaults to a standard skeleton block. */
  loadingFallback?: ReactNode
  /** Custom error view; defaults to `ErrorState`. */
  errorFallback?: ReactNode
  /** Custom empty view; defaults to `EmptyState`. */
  emptyFallback?: ReactNode
  /** Ready-state UI as JSX or a type-narrowed render callback receiving `NonNullable<T>`. */
  children: ReactNode | ((data: NonNullable<T>) => ReactNode)
}

/**
 * Declarative async state boundary unifying loading, error, empty, and ready rendering
 * across TanStack Query consumers without scattered `if (isLoading)` / `if (isError)` chains.
 *
 * @param props - Query flags, optional fallbacks, and ready-state children.
 */
export function QueryState<T = unknown>({
  data,
  isLoading = false,
  isError = false,
  error,
  isEmpty,
  onRetry,
  loadingFallback,
  errorFallback,
  emptyFallback,
  children,
}: IQueryStateProps<T>) {
  if (isLoading) {
    return (
      <>
        {loadingFallback ?? (
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-24 w-full rounded-card" />
            <Skeleton className="h-40 w-full rounded-card" />
          </div>
        )}
      </>
    )
  }

  if (isError) {
    return <>{errorFallback ?? <ErrorState error={error} onRetry={onRetry} />}</>
  }

  if (typeof children === "function") {
    if (data === undefined || data === null) {
      return <>{emptyFallback ?? errorFallback ?? <EmptyState />}</>
    }

    const resolvedData = data as NonNullable<T>
    const shouldShowEmpty =
      typeof isEmpty === "function"
        ? isEmpty(resolvedData)
        : isEmpty !== undefined
          ? isEmpty
          : Array.isArray(resolvedData) && resolvedData.length === 0

    if (shouldShowEmpty) {
      return <>{emptyFallback ?? <EmptyState />}</>
    }

    return <>{children(resolvedData)}</>
  }

  if (isEmpty === true) {
    return <>{emptyFallback ?? <EmptyState />}</>
  }

  return <>{children}</>
}
