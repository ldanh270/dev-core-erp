import { useLocale } from "@/hooks/use-locale"

import { useCallback, useMemo } from "react"

import type { IDbSchemaData, ITableDef } from "../database-reference.types"
import { formatTableSummary } from "../database-reference.utils"

export interface IUseDatabaseTableSheetParams {
  table: ITableDef | null
  schema: IDbSchemaData
  onCopy: (text: string) => void
}

/**
 * Custom hook providing derived metadata, indexes, and summary metrics for table detail drawer.
 */
export function useDatabaseTableSheet({ table, schema, onCopy }: IUseDatabaseTableSheetParams) {
  const { t } = useLocale()

  const module = useMemo(
    () => (table ? schema.modules.find((item) => item.id === table.module) : undefined),
    [table, schema.modules],
  )

  const enumDefinitions = useMemo(() => new Map(Object.entries(schema.enums)), [schema.enums])

  const indexes = useMemo(() => table?.indexes ?? [], [table?.indexes])

  const metricCounts = useMemo(() => {
    if (!table) return []
    return [
      { label: t("security:databaseReference.sheet.metrics.columns"), value: table.columns.length },
      { label: t("security:databaseReference.sheet.metrics.indexes"), value: indexes.length },
      {
        label: t("security:databaseReference.sheet.metrics.outgoingRelations"),
        value: table.outgoingRelations.length,
      },
      {
        label: t("security:databaseReference.sheet.metrics.incomingRelations"),
        value: table.incomingRelations.length,
      },
    ]
  }, [table, indexes.length, t])

  const handleCopyMetadata = useCallback(() => {
    if (table) {
      onCopy(formatTableSummary(table))
    }
  }, [table, onCopy])

  return {
    module,
    enumDefinitions,
    indexes,
    metricCounts,
    handleCopyMetadata,
  }
}
