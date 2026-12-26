import { escapeCsvCell } from "../download-blob.util"
import { EXPORT_FORMAT, type IExportOptions, type IExportStrategy } from "../export.types"

const CSV_UTF8_BOM = "\uFEFF"
const CSV_MIME_TYPE = "text/csv;charset=utf-8;"

/**
 * Serializes tabular records into an RFC 4180 UTF-8 CSV Blob with BOM
 * so Microsoft Excel displays Vietnamese characters cleanly.
 *
 * @pattern Strategy
 */
export class CsvExportStrategy implements IExportStrategy {
  public readonly format = EXPORT_FORMAT.CSV
  public readonly extension = ".csv"
  public readonly mimeType = CSV_MIME_TYPE

  public buildBlob<T>({ data, columns }: IExportOptions<T>): Blob {
    const headerRow = columns.map((column) => escapeCsvCell(column.header)).join(",")
    const bodyRows = data.map((item) =>
      columns.map((column) => escapeCsvCell(column.accessor(item))).join(","),
    )
    const csvContent = `${headerRow}\n${bodyRows.join("\n")}${bodyRows.length > 0 ? "\n" : ""}`
    return new Blob([CSV_UTF8_BOM + csvContent], { type: this.mimeType })
  }
}
