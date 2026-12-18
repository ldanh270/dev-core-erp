import { useLocale } from "@/hooks/use-locale"

import { useCallback } from "react"

import type { IModuleDef, ITableDef } from "../database-reference.types"
import { useDatabaseErdTab } from "../hooks/use-database-erd-tab"
import { DatabaseErdCanvas } from "./DatabaseErdCanvas"
import { DatabaseErdControls } from "./DatabaseErdControls"

/**
 * Props for the interactive ERD tab container.
 */
interface IDatabaseErdTabProps {
  tables: ITableDef[]
  allTables: ITableDef[]
  modules: IModuleDef[]
  selectedModule: string
  onModuleChange: (moduleId: string) => void
  selectedTableName: string | null
  onSelectTable: (table: ITableDef) => void
}

/**
 * Displays a pannable ERD with module filtering and focused cross-module relations.
 * Pure UI presentation component powered by `useDatabaseErdTab` hook.
 */
export function DatabaseErdTab({
  tables,
  allTables,
  modules,
  selectedModule,
  onModuleChange,
  selectedTableName,
  onSelectTable,
}: IDatabaseErdTabProps) {
  const { t } = useLocale()
  const {
    showCrossModuleRelations,
    setShowCrossModuleRelations,
    setFullscreenTarget,
    viewport,
    handleZoomIn,
    handleZoomOut,
  } = useDatabaseErdTab({
    tables,
    allTables,
    selectedModule,
    selectedTableName,
  })

  const { handleSelectNode } = viewport
  const onSelectCanvasNode = useCallback(
    (table: ITableDef) => {
      handleSelectNode(table, onSelectTable)
    },
    [handleSelectNode, onSelectTable],
  )

  return (
    <section
      ref={setFullscreenTarget}
      aria-label={t("security:databaseReference.erd.sectionAriaLabel")}
      className={`relative flex select-none flex-col overflow-hidden border border-border bg-card ${
        viewport.isFullscreen
          ? "fixed inset-0 z-40 h-dvh rounded-none p-3"
          : "flex-1 min-h-0 h-full w-full flex flex-col rounded-xl shadow-xs"
      }`}
    >
      <DatabaseErdControls
        modules={modules}
        selectedModule={selectedModule}
        onModuleChange={onModuleChange}
        tableCount={viewport.graph.nodes.length}
        showCrossModuleRelations={showCrossModuleRelations}
        onCrossModuleRelationsChange={setShowCrossModuleRelations}
        scale={viewport.scale}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFit={viewport.fitGraph}
        onResetLayout={viewport.resetNodePositions}
        isFullscreen={viewport.isFullscreen}
        onToggleFullscreen={() => {
          void viewport.toggleFullscreen()
        }}
      />
      <DatabaseErdCanvas
        graph={viewport.graph}
        modules={modules}
        selectedModule={selectedModule}
        selectedTableName={selectedTableName}
        scale={viewport.scale}
        pan={viewport.pan}
        isPanning={viewport.isPanning}
        viewportRef={viewport.viewportRef}
        onPointerDown={viewport.handlePointerDown}
        onPointerMove={viewport.handlePointerMove}
        onPointerUp={viewport.handlePointerUp}
        onSelectNode={onSelectCanvasNode}
      />
    </section>
  )
}
