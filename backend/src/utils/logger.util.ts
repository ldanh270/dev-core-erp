import { ENVIRONMENT, ENV_ENVIRONMENT } from "@/configs/system/server.config.ts"
import { getRequestContext } from "@/libs/request-context.ts"

/** Supported structured log severity levels. */
export const LOG_LEVEL = {
  DEBUG: "debug",
  INFO: "info",
  WARN: "warn",
  ERROR: "error",
} as const

type LogLevel = (typeof LOG_LEVEL)[keyof typeof LOG_LEVEL]

/** Placeholder replacing sensitive field values during structured log redaction. */
const REDACTED_VALUE = "[REDACTED]"
/** Keys matching this pattern are scrubbed recursively before writing log payloads. */
const SENSITIVE_KEY_PATTERN =
  /pass(word|wd)?|secret|token|authorization|cookie|api[-_]?key|credit[-_]?card|card[-_]?number|private[-_]?key/i
/** Maximum recursion depth when sanitizing nested log metadata objects. */
const MAX_REDACT_DEPTH = 6

/**
 * Serializes an `Error` instance into a safe plain object preserving name, message, stack, and code.
 *
 * @param error - Unknown error object to serialize.
 * @returns Plain serializable representation of the error.
 */
function serializeError(error: Error): Record<string, unknown> {
  const serialized: Record<string, unknown> = {
    name: error.name,
    message: error.message,
    stack: error.stack,
  }
  const extra = error as unknown as Record<string, unknown>
  if (typeof extra.code === "string") serialized.code = extra.code
  if (typeof extra.errorCode === "string") serialized.errorCode = extra.errorCode
  if (typeof extra.statusCode === "number") serialized.statusCode = extra.statusCode
  return serialized
}

/**
 * Recursively scrubs sensitive/PII keys and serializes Error instances for JSON logging.
 * Guards against circular references and deep object graphs.
 *
 * @param value - Arbitrary value passed as log metadata.
 * @param depth - Current recursion depth.
 * @param seen - WeakSet tracking visited objects to avoid circular JSON failures.
 * @returns Sanitized value safe to serialize with `JSON.stringify`.
 */
export function redactSensitiveData(
  value: unknown,
  depth = 0,
  seen = new WeakSet<object>(),
): unknown {
  if (value === null || value === undefined || typeof value !== "object") {
    return value
  }
  if (value instanceof Date) {
    return value.toISOString()
  }
  if (value instanceof Error) {
    return serializeError(value)
  }
  if (depth >= MAX_REDACT_DEPTH) {
    return "[TRUNCATED]"
  }
  if (seen.has(value)) {
    return "[CIRCULAR]"
  }
  seen.add(value)

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item, depth + 1, seen))
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key,
      SENSITIVE_KEY_PATTERN.test(key)
        ? REDACTED_VALUE
        : redactSensitiveData(entry, depth + 1, seen),
    ]),
  )
}

/**
 * Formats and writes a single JSON log line enriched with active `requestId` and `userId`.
 * Supports both `(message, ...args)` and structured `(metaObj, message)` invocation styles.
 *
 * @param level - Severity level (`debug` | `info` | `warn` | `error`).
 * @param first - Either a human-readable message string or a structured metadata object.
 * @param rest - Trailing message or additional metadata arguments.
 */
function emitLog(level: LogLevel, first: string | Record<string, unknown>, rest: unknown[]): void {
  if (level === LOG_LEVEL.DEBUG && ENV_ENVIRONMENT === ENVIRONMENT.PRODUCTION) {
    return
  }

  const ctx = getRequestContext()
  let message = ""
  let meta: Record<string, unknown> | undefined

  if (typeof first === "string") {
    message = first
    if (rest.length === 1 && rest[0] !== null && typeof rest[0] === "object") {
      meta = redactSensitiveData(rest[0]) as Record<string, unknown>
    } else if (rest.length > 0) {
      meta = { args: redactSensitiveData(rest) }
    }
  } else {
    meta = redactSensitiveData(first) as Record<string, unknown>
    message = typeof rest[0] === "string" ? rest[0] : ""
  }

  const record: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    ...(ctx?.requestId ? { requestId: ctx.requestId } : {}),
    ...(ctx?.userId ? { userId: ctx.userId } : {}),
    message,
    ...(meta ? { meta } : {}),
  }

  const line = JSON.stringify(record)
  if (level === LOG_LEVEL.ERROR) {
    process.stderr.write(`${line}\n`)
  } else {
    process.stdout.write(`${line}\n`)
  }
}

/**
 * Structured JSON logger with automatic `requestId`/`userId` correlation and PII/secret redaction.
 *
 * @layer Infrastructure
 */
export const logger = {
  /**
   * Emits a diagnostic debug entry (suppressed automatically in `production`).
   *
   * @param first - Message string or structured metadata object.
   * @param args - Optional metadata arguments or trailing message.
   */
  debug: (first: string | Record<string, unknown>, ...args: unknown[]): void => {
    emitLog(LOG_LEVEL.DEBUG, first, args)
  },

  /**
   * Emits an informational lifecycle or audit log entry.
   *
   * @param first - Message string or structured metadata object.
   * @param args - Optional metadata arguments or trailing message.
   */
  info: (first: string | Record<string, unknown>, ...args: unknown[]): void => {
    emitLog(LOG_LEVEL.INFO, first, args)
  },

  /**
   * Emits a warning for recoverable anomalies or security-relevant 4xx denials (`401`/`403`/`429`).
   *
   * @param first - Message string or structured metadata object.
   * @param args - Optional metadata arguments or trailing message.
   */
  warn: (first: string | Record<string, unknown>, ...args: unknown[]): void => {
    emitLog(LOG_LEVEL.WARN, first, args)
  },

  /**
   * Emits an error record for technical exceptions requiring operator investigation.
   *
   * @param first - Message string or structured metadata object.
   * @param args - Optional error/metadata arguments or trailing message.
   */
  error: (first: string | Record<string, unknown>, ...args: unknown[]): void => {
    emitLog(LOG_LEVEL.ERROR, first, args)
  },
}
