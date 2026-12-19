import { DataTablePage } from "@/components/common"
import { DatabaseDiagramView } from "@/components/features/system/database-reference/components/DatabaseDiagramView"
import { DatabaseReferenceHeaderActions } from "@/components/features/system/database-reference/components/DatabaseReferenceHeaderActions"
import { DatabaseTableSheet } from "@/components/features/system/database-reference/components/DatabaseTableSheet"
import type { ITableDef } from "@/components/features/system/database-reference/database-reference.types"
import { useDatabaseCategoryTabs } from "@/components/features/system/database-reference/hooks/use-database-category-tabs"
import { useDatabaseReference } from "@/components/features/system/database-reference/hooks/use-database-reference"
import { useDatabaseTableColumns } from "@/components/features/system/database-reference/hooks/use-database-table-columns"
import { useLocale } from "@/hooks/use-locale"

import { Database } from "lucide-react"

/**
 * Main coordinator page for Database Schema Reference & Interactive ERD Viewer.
 * Pure dumb UI; schema loading, filtering, pagination, and actions live in `useDatabaseReference`.
 */
export default function DatabaseReference() {
  const { t } = useLocale()
  const { allTables, dbSchema, state, actions } = useDatabaseReference()

  const categoryTabs = useDatabaseCategoryTabs({
    modules: dbSchema.modules,
    totalTables: dbSchema.metadata.totalTables,
  })

  const { columns } = useDatabaseTableColumns({
    allTables,
    onSelectTable: actions.handleSelectTable,
    onSelectTableByName: actions.handleSelectTableByName,
  })

  const headerActions = (
    <DatabaseReferenceHeaderActions
      activeTab={state.activeTab}
      totalTables={dbSchema.metadata.totalTables}
      totalColumns={dbSchema.metadata.totalColumns}
      totalRelations={dbSchema.metadata.totalRelations}
      totalEnums={dbSchema.metadata.totalEnums}
      onTabChange={actions.setActiveTab}
    />
  )

  const detailSheet = (
    <DatabaseTableSheet
      table={state.selectedTable}
      schema={dbSchema}
      onClose={actions.handleCloseDetailSheet}
      onSelectTable={actions.handleSelectTableByName}
      onViewErd={actions.handleViewErd}
      copied={state.isSelectedTableCopied}
      onCopy={actions.handleCopyMetadata}
    />
  )

  return state.activeTab === "diagram" ? (
    <DatabaseDiagramView
      headerActions={headerActions}
      detailSheet={detailSheet}
      filteredTables={state.filteredTables}
      allTables={allTables}
      modules={dbSchema.modules}
      selectedModule={state.selectedModule}
      onModuleChange={actions.handleModuleChange}
      selectedTableName={state.selectedTable?.name ?? null}
      onSelectTable={actions.handleSelectTable}
    />
  ) : (
    <DataTablePage<ITableDef>
      title={t("security:databaseReference.page.title")}
      description={t("security:databaseReference.page.description")}
      variant="viewport"
      containerClassName="h-dvh p-3 md:px-5 md:py-3 gap-2"
      headerActions={headerActions}
      tabs={{
        items: categoryTabs,
        activeTab: state.selectedModule,
        onTabChange: actions.handleModuleChange,
      }}
      search={{
        placeholder: t("security:databaseReference.page.searchPlaceholder"),
        value: state.searchQuery,
        onSearch: actions.handleSearchChange,
      }}
      columns={columns}
      data={state.visibleTables}
      keyExtractor={(table) => table.name}
      onRowClick={actions.handleSelectTable}
      activeRowKey={state.selectedTable?.name ?? null}
      emptyState={{
        icon: Database,
        title: t("security:databaseReference.page.emptyTitle"),
        description: t("security:databaseReference.page.emptyDescription"),
      }}
      pagination={state.paginationConfig}
      extraContent={detailSheet}
    />
  )
}
