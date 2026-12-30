/** Severity and category levels emitted by the MCP server structured logger. */
export type LogLevel = "info" | "success" | "warn" | "error" | "debug" | "http" | "tool"

/** Structured logger contract writing newline-delimited JSON records to `stderr`. */
export interface ILogger {
  info(...args: unknown[]): void
  success(...args: unknown[]): void
  warn(...args: unknown[]): void
  error(...args: unknown[]): void
  debug(...args: unknown[]): void
  http(...args: unknown[]): void
  tool(...args: unknown[]): void
}

/**
 * Converts unknown log arguments into JSON-safe values, preserving `Error` name, message, and stack.
 *
 * @param value - Arbitrary value passed to a logger method.
 * @returns Serializable primitive, object, or normalized error descriptor.
 */
function serializeLogValue(value: unknown): unknown {
  if (value instanceof Error) {
    return { name: value.name, message: value.message, stack: value.stack }
  }
  return value
}

/**
 * Safely encodes a structured log record into JSON, falling back to string coercion on circular data.
 *
 * @param entry - Structured log payload object.
 * @returns Single-line JSON string ready for stream output.
 */
function stringifyLogEntry(entry: Record<string, unknown>): string {
  try {
    return JSON.stringify(entry)
  } catch {
    return JSON.stringify({
      timestamp: entry.timestamp,
      level: entry.level,
      message: String(entry.message),
      serializationError: true,
    })
  }
}

/**
 * Formats and writes a structured JSON log line to `process.stderr` so MCP STDIO JSON-RPC on
 * `process.stdout` is never corrupted.
 *
 * @param level - Severity or domain category tag for the log record.
 * @param args - Primary message followed by optional structured detail payloads.
 */
function writeStructuredLog(level: LogLevel, ...args: unknown[]): void {
  const [first, ...rest] = args
  const message =
    typeof first === "string"
      ? first
      : first instanceof Error
        ? first.message
        : first !== undefined
          ? String(first)
          : ""

  const details =
    typeof first === "string"
      ? rest.map(serializeLogValue)
      : [first, ...rest].filter((item) => item !== undefined).map(serializeLogValue)

  const entry: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(details.length === 1 ? { detail: details[0] } : {}),
    ...(details.length > 1 ? { details } : {}),
  }

  process.stderr.write(`${stringifyLogEntry(entry)}\n`)
}

/**
 * Default structured JSON logger for the MCP server; emits exclusively to `process.stderr`.
 *
 * @layer Infrastructure
 */
export class StructuredLogger implements ILogger {
  /**
   * Records an informational server lifecycle or request event.
   *
   * @param args - Event message and optional structured metadata.
   */
  public info(...args: unknown[]): void {
    writeStructuredLog("info", ...args)
  }

  /**
   * Records a completed operation milestone.
   *
   * @param args - Success summary and optional structured metadata.
   */
  public success(...args: unknown[]): void {
    writeStructuredLog("success", ...args)
  }

  /**
   * Records a recoverable anomaly, denied session check, or fallback condition.
   *
   * @param args - Warning summary and optional structured metadata.
   */
  public warn(...args: unknown[]): void {
    writeStructuredLog("warn", ...args)
  }

  /**
   * Records an unexpected failure or upstream error with serialized exception details.
   *
   * @param args - Failure summary and optional error or context objects.
   */
  public error(...args: unknown[]): void {
    writeStructuredLog("error", ...args)
  }

  /**
   * Records verbose diagnostic details only when `DEBUG=true` is set in the environment.
   *
   * @param args - Diagnostic message and optional payload values.
   */
  public debug(...args: unknown[]): void {
    if (process.env.DEBUG === "true") {
      writeStructuredLog("debug", ...args)
    }
  }

  /**
   * Records outbound DevCore ERP HTTP request traces.
   *
   * @param args - HTTP request summary and optional trace metadata.
   */
  public http(...args: unknown[]): void {
    writeStructuredLog("http", ...args)
  }

  /**
   * Records MCP tool invocation traces.
   *
   * @param args - Tool execution summary and optional trace metadata.
   */
  public tool(...args: unknown[]): void {
    writeStructuredLog("tool", ...args)
  }
}

/** Shared structured logger instance writing JSON lines to `process.stderr`. */
export const logger: ILogger = new StructuredLogger()
