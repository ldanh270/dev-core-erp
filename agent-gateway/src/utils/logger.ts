/**
 * Structured JSON logger for the Agent Gateway service.
 * Avoids raw `console.log` calls and emits machine-parseable log entries.
 */
export interface ILogger {
  info(scope: string, message: string, meta?: Record<string, unknown>): void
  warn(scope: string, message: string, meta?: Record<string, unknown>): void
  error(scope: string, message: string, error?: unknown, meta?: Record<string, unknown>): void
}

const formatError = (error: unknown): Record<string, unknown> | undefined => {
  if (!error) return undefined
  if (error instanceof Error) {
    return { name: error.name, message: error.message, stack: error.stack }
  }
  return { raw: String(error) }
}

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
  info(scope: string, message: string, meta?: Record<string, unknown>): void {
    writeLog(process.stdout, "info", scope, message, meta)
  }

  warn(scope: string, message: string, meta?: Record<string, unknown>): void {
    writeLog(process.stderr, "warn", scope, message, meta)
  }

  error(scope: string, message: string, error?: unknown, meta?: Record<string, unknown>): void {
    writeLog(process.stderr, "error", scope, message, {
      ...meta,
      ...(error !== undefined ? { error: formatError(error) } : {}),
    })
  }
}

export const logger: ILogger = new StructuredLogger()
