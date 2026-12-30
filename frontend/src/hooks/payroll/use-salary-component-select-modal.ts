import { useSalaryComponents } from "@/hooks/payroll/use-salary-components"
import type { ISalaryComponent } from "@/types/payroll.types"

import { useCallback, useMemo, useState } from "react"

/** Sentinel filter value matching all salary component types in the picker. */
export const SALARY_COMPONENT_FILTER_ALL = "all"

const SELECTION_RESET_DELAY_MS = 200

/** Configuration parameters accepted by `useSalaryComponentSelectModal`. */
export interface IUseSalaryComponentSelectModalParams {
  onOpenChange: (open: boolean) => void
  onSelect: (components: ISalaryComponent[]) => void
  existingComponentIds?: string[]
}

/**
 * Encapsulates component catalog fetching, search/type filtering, multi-row selection,
 * and deferred selection reset for `SalaryComponentSelectModal`.
 *
 * @param params - Modal close handler, selection confirmation callback, and already-added component IDs to exclude.
 * @returns Filtered rows, selection set, filter controls, and dialog action handlers.
 */
export function useSalaryComponentSelectModal({
  onOpenChange,
  onSelect,
  existingComponentIds = [],
}: IUseSalaryComponentSelectModalParams) {
  const { data: salaryComponents, isLoading } = useSalaryComponents()

  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<string>(SALARY_COMPONENT_FILTER_ALL)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const filteredComponents = useMemo(() => {
    if (!salaryComponents) return []
    const normalizedSearch = searchTerm.toLowerCase()
    return salaryComponents.filter((comp) => {
      if (existingComponentIds.includes(comp.id)) return false

      const matchesSearch =
        comp.code.toLowerCase().includes(normalizedSearch) ||
        comp.name.toLowerCase().includes(normalizedSearch)
      const matchesType = filterType === SALARY_COMPONENT_FILTER_ALL || comp.type === filterType

      return matchesSearch && matchesType
    })
  }, [salaryComponents, searchTerm, filterType, existingComponentIds])

  const isAllSelected =
    selectedIds.size === filteredComponents.length && filteredComponents.length > 0

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((previous) => {
      const next = new Set(previous)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  const handleToggleAll = useCallback(() => {
    setSelectedIds((previous) => {
      if (previous.size === filteredComponents.length && filteredComponents.length > 0) {
        return new Set()
      }
      return new Set(filteredComponents.map((c) => c.id))
    })
  }, [filteredComponents])

  const clearSelectionAfterClose = useCallback(() => {
    setTimeout(() => {
      setSelectedIds(new Set())
    }, SELECTION_RESET_DELAY_MS)
  }, [])

  const handleSave = useCallback(() => {
    if (!salaryComponents) return
    const selected = salaryComponents.filter((c) => selectedIds.has(c.id))
    onSelect(selected)
    onOpenChange(false)
    clearSelectionAfterClose()
  }, [clearSelectionAfterClose, onOpenChange, onSelect, salaryComponents, selectedIds])

  const handleCancel = useCallback(() => {
    onOpenChange(false)
    clearSelectionAfterClose()
  }, [clearSelectionAfterClose, onOpenChange])

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        handleCancel()
      }
    },
    [handleCancel],
  )

  const handleReset = useCallback(() => {
    setSearchTerm("")
    setFilterType(SALARY_COMPONENT_FILTER_ALL)
  }, [])

  return {
    isLoading,
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    selectedIds,
    filteredComponents,
    isAllSelected,
    handleToggleSelect,
    handleToggleAll,
    handleSave,
    handleCancel,
    handleOpenChange,
    handleReset,
  }
}
