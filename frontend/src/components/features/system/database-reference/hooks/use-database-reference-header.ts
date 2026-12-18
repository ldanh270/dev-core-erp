import { useLocale } from "@/hooks/use-locale"

import { useCallback, useMemo } from "react"

import { Code2, Layers, Network, Table2 } from "lucide-react"

export interface IUseDatabaseReferenceHeaderParams {
  totalTables: number
  totalColumns: number
  totalRelations: number
  totalEnums: number
  onTabChange: (tab: "tables" | "diagram") => void
}

/**
 * Custom hook providing metric counters and tab change handling for DatabaseReferenceHeader.
 */
export function useDatabaseReferenceHeader({
  totalTables,
  totalColumns,
  totalRelations,
  totalEnums,
  onTabChange,
}: IUseDatabaseReferenceHeaderParams) {
  const { t } = useLocale()

  const metricItems = useMemo(
    () => [
      {
        icon: Table2,
        label: t("security:databaseReference.header.metrics.tables"),
        value: totalTables,
      },
      {
        icon: Layers,
        label: t("security:databaseReference.header.metrics.columns"),
        value: totalColumns,
      },
      {
        icon: Network,
        label: t("security:databaseReference.header.metrics.relations"),
        value: totalRelations,
      },
      {
        icon: Code2,
        label: t("security:databaseReference.header.metrics.enums"),
        value: totalEnums,
      },
    ],
    [totalTables, totalColumns, totalRelations, totalEnums, t],
  )

  const handleTabChange = useCallback(
    (value: string) => {
      if (value === "tables" || value === "diagram") {
        onTabChange(value)
      }
    },
    [onTabChange],
  )

  return {
    metricItems,
    handleTabChange,
  }
}
