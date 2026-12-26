import {
  CsvExportStrategy,
  EXPORT_FORMAT,
  ExportStrategyRegistry,
  type IExportColumn,
  XlsxExportStrategy,
  convertCsvBlobToXlsxBlob,
  ensureFilenameExtension,
  escapeCsvCell,
  exportStrategyRegistry,
  sanitizeSpreadsheetCell,
} from "@/utils/export"

import { describe, expect, it } from "vitest"
import * as XLSX from "xlsx"

interface ISampleEmployee {
  code: string
  fullName: string
  salary: number
  formulaNote: string
}

const SAMPLE_COLUMNS: readonly IExportColumn<ISampleEmployee>[] = [
  { header: "Mã NV", accessor: (row) => row.code },
  { header: "Họ và tên", accessor: (row) => row.fullName },
  { header: "Lương", accessor: (row) => row.salary },
  { header: "Ghi chú", accessor: (row) => row.formulaNote },
]

const SAMPLE_DATA: readonly ISampleEmployee[] = [
  {
    code: "NV001",
    fullName: 'Nguyễn Văn "An", Jr.',
    salary: 15000000,
    formulaNote: "=SUM(A1:A2)",
  },
]

describe("export utilities and strategies", () => {
  it("neutralizes spreadsheet formula prefixes while keeping numeric values intact", () => {
    expect(sanitizeSpreadsheetCell("=1+1")).toBe("'=1+1")
    expect(sanitizeSpreadsheetCell("+cmd")).toBe("'+cmd")
    expect(sanitizeSpreadsheetCell("-100")).toBe("'-100")
    expect(sanitizeSpreadsheetCell("@user")).toBe("'@user")
    expect(sanitizeSpreadsheetCell(42000)).toBe(42000)
    expect(sanitizeSpreadsheetCell(true)).toBe(true)
    expect(sanitizeSpreadsheetCell(null)).toBe("")
    expect(sanitizeSpreadsheetCell(Number.NaN)).toBe("")
  })

  it("escapes CSV quotes and preserves commas inside quoted cells", () => {
    expect(escapeCsvCell('Hello "World", VN')).toBe('"Hello ""World"", VN"')
    expect(escapeCsvCell("=IMPORTXML()")).toBe('"\'=IMPORTXML()"')
  })

  it("ensures filename extensions without duplicating existing suffix", () => {
    expect(ensureFilenameExtension("employees_2026-12-26", ".xlsx")).toBe(
      "employees_2026-12-26.xlsx",
    )
    expect(ensureFilenameExtension("employees.XLSX", ".xlsx")).toBe("employees.XLSX")
    expect(ensureFilenameExtension("report", "csv")).toBe("report.csv")
  })

  it("builds UTF-8 BOM CSV blob with proper Vietnamese text and escaping", async () => {
    const strategy = new CsvExportStrategy()
    const blob = strategy.buildBlob({
      data: SAMPLE_DATA,
      columns: SAMPLE_COLUMNS,
      filename: "employees",
    })

    // Read raw UTF-8 bytes to verify the BOM (\uFEFF -> EF BB BF) is preserved.
    const bytes = new Uint8Array(await blob.arrayBuffer())
    expect(bytes[0]).toBe(0xef)
    expect(bytes[1]).toBe(0xbb)
    expect(bytes[2]).toBe(0xbf)

    const text = new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes)
    expect(text.startsWith("\uFEFF")).toBe(true)
    expect(text).toContain('"Mã NV","Họ và tên","Lương","Ghi chú"')
    expect(text).toContain('"NV001","Nguyễn Văn ""An"", Jr.","15000000","\'=SUM(A1:A2)"')
  })

  it("builds a valid native .xlsx workbook readable by SheetJS", async () => {
    const strategy = new XlsxExportStrategy()
    const blob = await strategy.buildBlob({
      data: SAMPLE_DATA,
      columns: SAMPLE_COLUMNS,
      filename: "employees",
      sheetName: "Nhân sự / 2026",
    })

    const buffer = await blob.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: "array" })
    expect(workbook.SheetNames).toEqual(["Nhân sự   2026"])

    const sheet = workbook.Sheets["Nhân sự   2026"]
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 })
    expect(rows[0]).toEqual(["Mã NV", "Họ và tên", "Lương", "Ghi chú"])
    expect(rows[1]).toEqual(["NV001", 'Nguyễn Văn "An", Jr.', 15000000, "'=SUM(A1:A2)"])
  })

  it("resolves registered strategies and rejects unregistered formats", () => {
    expect(exportStrategyRegistry.get(EXPORT_FORMAT.CSV).extension).toBe(".csv")
    expect(exportStrategyRegistry.get(EXPORT_FORMAT.XLSX).extension).toBe(".xlsx")

    const emptyRegistry = new ExportStrategyRegistry()
    expect(() => emptyRegistry.get(EXPORT_FORMAT.CSV)).toThrow("Unsupported export format")
  })

  it("converts a UTF-8 CSV blob into a valid native .xlsx workbook", async () => {
    const csvBlob = new CsvExportStrategy().buildBlob({
      data: SAMPLE_DATA,
      columns: SAMPLE_COLUMNS,
      filename: "attendance",
    })
    const xlsxBlob = await convertCsvBlobToXlsxBlob(csvBlob, "Attendance")
    const workbook = XLSX.read(await xlsxBlob.arrayBuffer(), { type: "array" })

    expect(workbook.SheetNames).toEqual(["Attendance"])
    const rows = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets.Attendance, { header: 1 })
    expect(rows[0]).toEqual(["Mã NV", "Họ và tên", "Lương", "Ghi chú"])
    expect(rows[1]).toEqual(["NV001", 'Nguyễn Văn "An", Jr.', 15000000, "'=SUM(A1:A2)"])
  })
})
