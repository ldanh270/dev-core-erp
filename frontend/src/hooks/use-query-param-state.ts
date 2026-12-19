import { useCallback, useMemo } from "react"

import { useSearchParams } from "react-router-dom"

/** Configuration options for `useQueryParamState`. */
export interface IUseQueryParamStateOptions<T> {
  /** Default value returned when the URL param is absent or fails parsing. */
  defaultValue: T
  /** Parses a raw query string value into the typed state value, returning `null`/`undefined` on invalid input. */
  parse?: (raw: string) => T | null | undefined
  /** Serializes a typed state value into its URL string representation. */
  serialize?: (value: T) => string
  /** Optional sibling parameter keys to remove whenever this parameter changes (e.g. resetting `page`). */
  resetKeys?: readonly string[]
  /** Uses history `replace` instead of `push` (recommended for keystroke-level updates). */
  replace?: boolean
}

/**
 * Synchronizes a single view-state value (filter, tab, sort, search, or page)
 * with URL search params as the single source of truth.
 * Omits params equal to `defaultValue` to keep URLs clean.
 *
 * @param key - Constant query parameter key (from `QUERY_PARAMS`).
 * @param options - Default value, parser/serializer, and history options (`IUseQueryParamStateOptions`).
 * @returns Tuple `[value, setValue]` backed by router search params.
 */
export function useQueryParamState<T = string>(
  key: string,
  options: IUseQueryParamStateOptions<T>,
): readonly [T, (next: T, overrideOptions?: { replace?: boolean }) => void] {
  const { defaultValue, parse, serialize, resetKeys, replace = false } = options
  const [searchParams, setSearchParams] = useSearchParams()

  const serializeValue = useCallback(
    (val: T): string => (serialize ? serialize(val) : String(val)),
    [serialize],
  )

  const defaultSerialized = useMemo(
    () => serializeValue(defaultValue),
    [defaultValue, serializeValue],
  )

  const value = useMemo<T>(() => {
    const raw = searchParams.get(key)
    if (raw === null) return defaultValue
    if (parse) {
      const parsed = parse(raw)
      return parsed !== null && parsed !== undefined ? parsed : defaultValue
    }
    return raw as unknown as T
  }, [defaultValue, key, parse, searchParams])

  const setValue = useCallback(
    (next: T, overrideOptions?: { replace?: boolean }) => {
      const serialized = serializeValue(next)
      setSearchParams(
        (prev) => {
          const updated = new URLSearchParams(prev)
          if (!serialized || serialized === defaultSerialized) {
            updated.delete(key)
          } else {
            updated.set(key, serialized)
          }
          if (resetKeys) {
            for (const resetKey of resetKeys) {
              updated.delete(resetKey)
            }
          }
          return updated
        },
        { replace: overrideOptions?.replace ?? replace },
      )
    },
    [defaultSerialized, key, replace, resetKeys, serializeValue, setSearchParams],
  )

  return [value, setValue] as const
}
