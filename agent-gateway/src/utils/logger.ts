/**
 * Structured JSON logger for the Agent Gateway service.
 * Avoids raw console calls and emits machine-parseable log lines.
 */
export interface ILogger {
  info(scope: string, message: string, meta?: Record<string, unknown>): void
  warn(scope: string, message: string, meta?: Record<string, unknown>): void
  error(scope: string, message: string, error?: unknown, meta?: Record<string, unknown>): void
}

/**
 * Serializes an unknown thrown value into a safe JSON-friendly object for structured log payloads.
 *
 * @param error - Unknown error instance or primitive caught at a failure boundary.
 * @returns Structured `{ name, message, stack }` or `{ raw }` record, or `undefined` when falsy.
 */
const formatError = (error: unknown): Record<string, unknown> | undefined => {
  if (!error) return undefined
  if (error instanceof Error) {
    return { name: error.name, message: error.message, stack: error.stack }
  }
  return { raw: String(error) }
}

/**
 * Writes a single newline-delimited JSON log record to the target Node stream.
 *
 * @param stream - Destination stream (`process.stdout` for info, `process.stderr` for warn/error).
 * @param level - Severity tag attached to the JSON payload.
 * @param scope - Subsystem label (e.g. `App`, `Auth`, `Redis`) for log filtering.
 * @param message - Human-readable summary of the event.
 * @param meta - Optional structured fields merged into the root log object.
 */
const writeLog = (
  stream: NodeJS.WriteStream,
  level: "info" | "warn" | "error",
  scope: string,
  message: string,
  meta?: Record<string, unknown>,
): void => {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    scope,
    message,
    ...(meta ?? {}),
  }
  stream.write(`${JSON.stringify(entry)}\n`)
}

/**
 * Default stdout/stderr structured logger implementation.
 *
 * @layer Infrastructure
 */
export class StructuredLogger implements ILogger {
  /**
   * Emits an informational lifecycle or operational event to `stdout`.
   *
   * @param scope - Originating subsystem name.
   * @param message - Concise event description.
   * @param meta - Optional contextual metadata fields.
   */
  info(scope: string, message: string, meta?: Record<string, unknown>): void {
    writeLog(process.stdout, "info", scope, message, meta)
  }

  /**
   * Emits a recoverable anomaly or security warning to `stderr`.
   *
   * @param scope - Originating subsystem name.
   * @param message - Concise warning summary.
   * @param meta - Optional contextual metadata fields.
   */
  warn(scope: string, message: string, meta?: Record<string, unknown>): void {
    writeLog(process.stderr, "warn", scope, message, meta)
  }

  /**
   * Emits a technical failure record with serialized error details to `stderr`.
   *
   * @param scope - Originating subsystem name.
   * @param message - Failure context summary.
   * @param error - Optional thrown error or rejection reason.
   * @param meta - Optional contextual metadata fields.
   */
  error(scope: string, message: string, error?: unknown, meta?: Record<string, unknown>): void {
    writeLog(process.stderr, "error", scope, message, {
      ...meta,
      ...(error !== undefined ? { error: formatError(error) } : {}),
    })
  }
}

/** Default structured logger instance shared across the Agent Gateway. */
export const logger: ILogger = new StructuredLogger()
