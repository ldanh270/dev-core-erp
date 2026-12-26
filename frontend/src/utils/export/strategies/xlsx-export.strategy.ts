import { sanitizeSpreadsheetCell } from "../download-blob.util"
import { EXPORT_FORMAT, type IExportOptions, type IExportStrategy } from "../export.types"

const XLSX_MIME_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
const DEFAULT_SHEET_NAME = "Data"
const MAX_SHEET_NAME_LENGTH = 31
const MIN_COL_WIDTH = 10
const MAX_COL_WIDTH = 50
const COL_PADDING_CHARS = 3

/** Normalizes a worksheet title to comply with Excel's 31-char and forbidden-character rules. */
function normalizeSheetName(raw?: string): string {
  const cleaned = (raw ?? DEFAULT_SHEET_NAME).replace(/[\\/?*[\]:]/g, " ").trim()
  return (cleaned || DEFAULT_SHEET_NAME).slice(0, MAX_SHEET_NAME_LENGTH)
}

/**
 * Serializes tabular records into a native `.xlsx` workbook Blob using dynamically loaded SheetJS.
 * Dynamic import keeps the main application bundle unaffected until an export is triggered.
 *
 * @pattern Strategy
 */
export class XlsxExportStrategy implements IExportStrategy {
  public readonly format = EXPORT_FORMAT.XLSX
  public readonly extension = ".xlsx"
  public readonly mimeType = XLSX_MIME_TYPE

  public async buildBlob<T>({ data, columns, sheetName }: IExportOptions<T>): Promise<Blob> {
    const XLSX = await import("xlsx")
    const headers = columns.map((column) => String(sanitizeSpreadsheetCell(column.header)))
    const rows = data.map((item) =>
      columns.map((column) => sanitizeSpreadsheetCell(column.accessor(item))),
    )

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows])
    worksheet["!cols"] = columns.map((column, colIndex) => {
      if (column.width !== undefined) {
        return { wch: column.width }
      }
      const headerLen = headers.at(colIndex)?.length ?? MIN_COL_WIDTH
      let maxCellLen = headerLen
      for (const row of rows) {
        const len = String(row.at(colIndex) ?? "").length
        if (len > maxCellLen) maxCellLen = len
      }
      return {
        wch: Math.min(MAX_COL_WIDTH, Math.max(MIN_COL_WIDTH, maxCellLen + COL_PADDING_CHARS)),
      }
    })

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, normalizeSheetName(sheetName))
    const arrayBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" }) as ArrayBuffer

    return new Blob([arrayBuffer], { type: this.mimeType })
  }
}

/**
 * Converts a UTF-8 CSV `Blob` (e.g. returned from a backend CSV export endpoint)
 * into a native `.xlsx` workbook `Blob` using dynamically imported SheetJS.
 */
export async function convertCsvBlobToXlsxBlob(csvBlob: Blob, sheetName?: string): Promise<Blob> {
  const XLSX = await import("xlsx")
  const csvText = await csvBlob.text()
  const parsedWorkbook = XLSX.read(csvText, { type: "string" })
  const worksheet = Object.values(parsedWorkbook.Sheets).at(0) ?? XLSX.utils.aoa_to_sheet([])

  const outWorkbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(outWorkbook, worksheet, normalizeSheetName(sheetName))
  const arrayBuffer = XLSX.write(outWorkbook, { bookType: "xlsx", type: "array" }) as ArrayBuffer

  return new Blob([arrayBuffer], { type: XLSX_MIME_TYPE })
}
