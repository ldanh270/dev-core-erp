import { downloadBlob, ensureFilenameExtension } from "./download-blob.util"
import {
  EXPORT_FORMAT,
  type ExportFormat,
  type IExportOptions,
  type IExportStrategy,
} from "./export.types"
import { CsvExportStrategy } from "./strategies/csv-export.strategy"
import { XlsxExportStrategy } from "./strategies/xlsx-export.strategy"

/**
 * Registry mapping export formats to concrete `IExportStrategy` implementations.
 * Adding a new format (e.g. PDF) requires only calling `register` without editing existing callers.
 *
 * @pattern Registry
 */
export class ExportStrategyRegistry {
  private readonly strategies = new Map<ExportFormat, IExportStrategy>()

  public register(strategy: IExportStrategy): this {
    this.strategies.set(strategy.format, strategy)
    return this
  }

  public get(format: ExportFormat): IExportStrategy {
    const strategy = this.strategies.get(format)
    if (!strategy) {
      throw new Error(`Unsupported export format: ${format}`)
    }
    return strategy
  }
}

export const exportStrategyRegistry = new ExportStrategyRegistry()
  .register(new CsvExportStrategy())
  .register(new XlsxExportStrategy())

/**
 * Exports typed tabular data using the configured format strategy and triggers a browser download.
 *
 * @template T - Domain record type
 * @param options - Columns, records, filename, and target format (`csv` | `xlsx`)
 */
export async function exportTabularData<T>(options: IExportOptions<T>): Promise<void> {
  const format = options.format ?? EXPORT_FORMAT.CSV
  const strategy = exportStrategyRegistry.get(format)
  const blob = await strategy.buildBlob(options)
  const resolvedFilename = ensureFilenameExtension(options.filename, strategy.extension)
  downloadBlob(blob, resolvedFilename)
}
