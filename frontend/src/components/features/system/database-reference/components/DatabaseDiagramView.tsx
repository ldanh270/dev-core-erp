import { PageContainer, PageHeader } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

import type React from "react"

import type { IDbSchemaData, ITableDef } from "../database-reference.types"
import { DatabaseErdTab } from "./DatabaseErdTab"

interface IDatabaseDiagramViewProps {
  headerActions: React.ReactNode
  detailSheet: React.ReactNode
  filteredTables: ITableDef[]
  allTables: ITableDef[]
  modules: IDbSchemaData["modules"]
  selectedModule: string
  onModuleChange: (mod: string) => void
  selectedTableName: string | null
  onSelectTable: (table: ITableDef) => void
}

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
