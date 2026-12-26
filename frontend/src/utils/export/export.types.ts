/**
 * Supported tabular export file formats.
 * Extending with a new format requires registering a matching `IExportStrategy`
 * in `exportRegistry` (Open/Closed Principle).
 */
export const EXPORT_FORMAT = {
  CSV: "csv",
  XLSX: "xlsx",
} as const

export const EXPORT_FORMAT_VALUES = [EXPORT_FORMAT.CSV, EXPORT_FORMAT.XLSX] as const

export type ExportFormat = (typeof EXPORT_FORMAT)[keyof typeof EXPORT_FORMAT]

/** Single column descriptor mapping a typed domain record to an exported cell. */
export interface IExportColumn<T> {
  readonly header: string
  readonly accessor: (item: T) => unknown
  /** Optional Excel column width in character units. Auto-computed when omitted. */
  readonly width?: number
}

/** Configuration passed to an `IExportStrategy` and `exportTabularData`. */
export interface IExportOptions<T> {
  readonly data: readonly T[]
  readonly columns: readonly IExportColumn<T>[]
  readonly filename: string
  readonly format?: ExportFormat
  /** Worksheet name used by spreadsheet strategies (e.g. XLSX). */
  readonly sheetName?: string
}

/**
 * Contract for pluggable export format serializers.
 *
 * @pattern Strategy
 */
export interface IExportStrategy {
  readonly format: ExportFormat
  readonly extension: string
  readonly mimeType: string
  buildBlob<T>(options: IExportOptions<T>): Promise<Blob> | Blob
}
