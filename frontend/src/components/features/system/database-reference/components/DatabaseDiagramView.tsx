import { PageContainer, PageHeader } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

import type React from "react"

import type { IDbSchemaData, ITableDef } from "../database-reference.types"
import { DatabaseErdTab } from "./DatabaseErdTab"

/** Props contract for `DatabaseDiagramView`. */
interface IDatabaseDiagramViewProps {
  /** Toolbar controls rendered in the top-right page header slot. */
  headerActions: React.ReactNode
  /** Slide-over detail sheet rendered when a schema table node is selected. */
  detailSheet: React.ReactNode
  /** Tables matching the active module filter and search query. */
  filteredTables: ITableDef[]
  /** Unfiltered table catalog used to resolve cross-module foreign-key edges. */
  allTables: ITableDef[]
  /** Business module groupings displayed in the ERD legend and filter bar. */
  modules: IDbSchemaData["modules"]
  /** Active module filter identifier (`"ALL"` or a module key). */
  selectedModule: string
  /** Callback invoked when the user switches the active module filter. */
  onModuleChange: (mod: string) => void
  /** Currently highlighted table name, or `null` when none is selected. */
  selectedTableName: string | null
  /** Callback invoked when a user selects a table node in the ERD canvas. */
  onSelectTable: (table: ITableDef) => void
}

/**
 * Renders the full-viewport Entity-Relationship Diagram view for the interactive
 * database schema reference, pairing the page header with `DatabaseErdTab` and detail sheet.
 *
 * @param props - Schema table datasets, module filters, slots, and selection callbacks.
 */
export function DatabaseDiagramView({
  headerActions,
  detailSheet,
  filteredTables,
  allTables,
  modules,
  selectedModule,
  onModuleChange,
  selectedTableName,
  onSelectTable,
}: IDatabaseDiagramViewProps) {
  const { t } = useLocale()

  return (
    <PageContainer
      variant="table"
      className="h-dvh p-3 md:px-5 md:py-3 gap-2 flex flex-col overflow-hidden"
    >
      <PageHeader
        title={t("security:databaseReference.page.title")}
        description={t("security:databaseReference.page.description")}
        actions={headerActions}
      />
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <DatabaseErdTab
          tables={filteredTables}
          allTables={allTables}
          modules={modules}
          selectedModule={selectedModule}
          onModuleChange={onModuleChange}
          selectedTableName={selectedTableName}
          onSelectTable={onSelectTable}
        />
      </div>
      {detailSheet}
    </PageContainer>
  )
}
