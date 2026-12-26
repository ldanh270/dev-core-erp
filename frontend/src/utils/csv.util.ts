import { downloadBlob, escapeCsvCell } from "@/utils/export/download-blob.util"

const CSV_UTF8_BOM = "\uFEFF"
const CSV_MIME_TYPE = "text/csv;charset=utf-8;"

/**
 * Formats header line for a streaming CSV export, escaping double-quotes and formula prefixes.
 *
 * @param columns - Column definitions containing header titles
 * @returns Formatted CSV header row terminated by newline
 */
export function buildCSVHeaders(columns: readonly { header: string }[]): string {
  return columns.map((c) => escapeCsvCell(c.header)).join(",") + "\n"
}

/**
 * Formats a chunk of data records into RFC 4180 CSV string rows.
 * Used by batched/streaming exports (e.g. 50,000-row activity logs).
 *
 * @template T - Record data type
 * @param data - Array of record items to format
 * @param columns - Array of column accessors mapping record to cell value
 * @returns Formatted CSV rows terminated by newlines
 */
export function buildCSVChunk<T>(
  data: readonly T[],
  columns: readonly { accessor: (item: T) => unknown }[],
): string {
  return (
    data
      .map((item) => columns.map((col) => escapeCsvCell(col.accessor(item))).join(","))
      .join("\n") + "\n"
  )
}

/**
 * Combines CSV string chunks and triggers browser file download with UTF-8 BOM
 * via the shared `downloadBlob` helper.
 *
 * @param chunks - Array of CSV chunk strings (headers + body rows)
 * @param filename - Target filename for download (e.g. "activity_logs.csv")
 */
export function downloadCSVFromChunks(chunks: readonly string[], filename: string): void {
  const csvContent = chunks.join("")
  const blob = new Blob([CSV_UTF8_BOM + csvContent], { type: CSV_MIME_TYPE })
  downloadBlob(blob, filename)
}
