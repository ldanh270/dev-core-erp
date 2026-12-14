import { DataTablePage } from "@/components/common"
import { DatabaseDiagramView } from "@/components/features/system/database-reference/components/DatabaseDiagramView"
import { DatabaseReferenceHeaderActions } from "@/components/features/system/database-reference/components/DatabaseReferenceHeaderActions"
import { DatabaseTableSheet } from "@/components/features/system/database-reference/components/DatabaseTableSheet"
import type { ITableDef } from "@/components/features/system/database-reference/database-reference.types"
import { DATABASE_PAGE_SIZE_OPTIONS } from "@/components/features/system/database-reference/database-schema.data"
import { useDatabaseCategoryTabs } from "@/components/features/system/database-reference/hooks/use-database-category-tabs"
import { useDatabaseReference } from "@/components/features/system/database-reference/hooks/use-database-reference"
import { useDatabaseTableColumns } from "@/components/features/system/database-reference/hooks/use-database-table-columns"

import { Database } from "lucide-react"

/**
 * Main coordinator page for Database Schema Reference & Interactive ERD Viewer.
 * Pure dumb UI; schema loading, filtering, pagination, and actions live in `useDatabaseReference`.
 */
export default function DatabaseReference() {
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

  if (state.activeTab === "diagram") {
    return (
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
    )
  }

  return (
    <DataTablePage<ITableDef>
      title="Database Schema Reference"
      description="Tra cứu lược đồ cơ sở dữ liệu và sơ đồ quan hệ thực thể (ERD)."
      variant="viewport"
      containerClassName="h-dvh p-3 md:px-5 md:py-3 gap-2"
      headerActions={headerActions}
      tabs={{
        items: categoryTabs,
        activeTab: state.selectedModule,
        onTabChange: actions.handleModuleChange,
      }}
      search={{
        placeholder: "Tìm tên bảng, cột, mô tả...",
        value: state.searchQuery,
        onSearch: actions.handleSearchChange,
      }}
      columns={columns}
      data={state.visibleTables}
      keyExtractor={(table) => table.name}
      onRowClick={actions.handleSelectTable}
      rowClassName={(table) =>
        state.selectedTable?.name === table.name ? "bg-primary/10 hover:bg-primary/15" : undefined
      }
      emptyState={{
        icon: Database,
        title: "Không tìm thấy bảng",
        description: "Thử từ khóa khác hoặc bỏ bộ lọc phân hệ.",
      }}
      pagination={{
        currentPage: state.currentPage,
        totalPages: state.totalPages,
        totalItems: state.filteredTables.length,
        itemsPerPage: state.pageSize,
        onPageChange: actions.setCurrentPage,
        onItemsPerPageChange: actions.handleItemsPerPageChange,
        pageSizeOptions: DATABASE_PAGE_SIZE_OPTIONS,
      }}
      extraContent={detailSheet}
    />
  )
}
