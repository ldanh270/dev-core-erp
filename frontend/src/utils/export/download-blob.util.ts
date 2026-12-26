const FORMULA_INJECTION_PREFIX_PATTERN = /^[=+\-@\t\r]/

/**
 * Neutralizes spreadsheet formula injection (CSV/Excel DDE) on string cells
 * while preserving numeric and boolean primitives for typed workbook columns.
 */
export function sanitizeSpreadsheetCell(value: unknown): string | number | boolean {
  if (value === null || value === undefined) return ""
  if (typeof value === "number") return Number.isFinite(value) ? value : ""
  if (typeof value === "boolean") return value
  const text = String(value)
  return FORMULA_INJECTION_PREFIX_PATTERN.test(text) ? `'${text}` : text
}

/**
 * Formats a single cell value as an RFC 4180 double-quoted CSV field.
 */
export function escapeCsvCell(value: unknown): string {
  const safe = sanitizeSpreadsheetCell(value)
  return `"${String(safe).replace(/"/g, '""')}"`
}

/**
 * Ensures the target filename ends with the requested file extension (case-insensitive).
 */
export function ensureFilenameExtension(filename: string, extension: string): string {
  const normalizedExt = extension.startsWith(".") ? extension : `.${extension}`
  return filename.toLowerCase().endsWith(normalizedExt.toLowerCase())
    ? filename
    : `${filename}${normalizedExt}`
}

/**
 * Single Source of Truth for triggering a browser file download from a `Blob`
 * and releasing its temporary object URL immediately afterward.
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.setAttribute("download", filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
