import { SYSTEM_CONFIG } from "@/config/system.config"
import { useLocale } from "@/hooks/use-locale"
import { useClientPagination } from "@/hooks/use-pagination"
import { toast } from "@/lib/toast"

import { useCallback, useMemo, useState } from "react"

import type { IDbSchemaData, ITableDef } from "../database-reference.types"
import { filterTables } from "../database-reference.utils"
import {
  DATABASE_ALL_TABLES,
  DATABASE_PAGE_SIZE_OPTIONS,
  DATABASE_SCHEMA_DATA,
} from "../database-schema.data"

export type ActiveTab = "tables" | "diagram"

const CLIPBOARD_FEEDBACK_DURATION_MS = 2000

/** Optional overrides for `useDatabaseReference`; defaults to the generated schema catalog. */
export interface IUseDatabaseReferenceParams {
  allTables?: ITableDef[]
  dbSchema?: IDbSchemaData
  pageSize?: number
}

/**
 * Master coordinator hook managing state, pagination slicing, and actions for `DatabaseReference`.
 * Decouples schema loading, filtering, module switching, search queries, and detail drawer state.
 */
export function useDatabaseReference({
  allTables = DATABASE_ALL_TABLES,
  dbSchema = DATABASE_SCHEMA_DATA,
  pageSize: initialPageSize = SYSTEM_CONFIG.PAGINATION.DEFAULT_LIMIT,
}: IUseDatabaseReferenceParams = {}) {
  const { t } = useLocale()
  const [activeTab, setActiveTab] = useState<ActiveTab>("tables")
  const [selectedModule, setSelectedModule] = useState("ALL")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTable, setSelectedTable] = useState<ITableDef | null>(null)
  const [copiedTableName, setCopiedTableName] = useState<string | null>(null)

  const filteredTables = useMemo(
    () => filterTables(allTables, dbSchema.modules, dbSchema.enums, selectedModule, searchQuery),
    [allTables, dbSchema.modules, dbSchema.enums, selectedModule, searchQuery],
  )

  const {
    paginatedItems: visibleTables,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    resetPage,
    paginationConfig,
  } = useClientPagination(filteredTables, {
    initialPageSize,
    pageSizeOptions: DATABASE_PAGE_SIZE_OPTIONS,
  })

  const isSelectedTableCopied = selectedTable !== null && copiedTableName === selectedTable.name

  const handleSelectTable = useCallback((table: ITableDef) => {
    setSelectedTable(table)
  }, [])

  const handleCloseDetailSheet = useCallback(() => {
    setSelectedTable(null)
  }, [])

  const handleSelectTableByName = useCallback(
    (tableName: string) => {
      const table = allTables.find((item) => item.name === tableName)
      if (table) setSelectedTable(table)
    },
    [allTables],
  )

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value)
      resetPage()
    },
    [resetPage],
  )

  const handleModuleChange = useCallback(
    (moduleId: string) => {
      setSelectedModule(moduleId)
      resetPage()
    },
    [resetPage],
  )

  const handleItemsPerPageChange = setPageSize

  const handleViewErd = useCallback((moduleId: string) => {
    setSelectedModule(moduleId)
    setSelectedTable(null)
    setActiveTab("diagram")
  }, [])

  const handleCopyMetadata = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        setCopiedTableName(selectedTable?.name ?? null)
        toast.success(t("security:databaseReference.toasts.copySuccess"))
        window.setTimeout(() => {
          setCopiedTableName(null)
        }, CLIPBOARD_FEEDBACK_DURATION_MS)
      } catch {
        toast.error(t("security:databaseReference.toasts.copyError"))
      }
    },
    [selectedTable, t],
  )

  return {
    allTables,
    dbSchema,
    state: {
      activeTab,
      selectedModule,
      searchQuery,
      currentPage,
      pageSize,
      totalPages,
      selectedTable,
      copiedTableName,
      isSelectedTableCopied,
      filteredTables,
      visibleTables,
      paginationConfig,
    },
    actions: {
      setActiveTab,
      setCurrentPage,
      setPageSize,
      setSelectedTable,
      handleSelectTable,
      handleCloseDetailSheet,
      handleSelectTableByName,
      handleSearchChange,
      handleModuleChange,
      handleItemsPerPageChange,
      handleViewErd,
      handleCopyMetadata,
    },
  }
}
