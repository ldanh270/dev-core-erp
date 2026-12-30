import { CUSTOM_QUERY_TYPE } from "@/config/entities/project.config"
import { QUERY_PARAMS } from "@/config/system.config"
import { PROJECT_QUERY_KEY } from "@/constants/gantt.constants"
import { i18n } from "@/i18n"
import { customQueryApi } from "@/lib/api/custom-query.api"
import type { ICustomQuery } from "@/lib/api/custom-query.api"
import { toast } from "@/lib/toast"
import { extractErrorMessage } from "@/utils/error-helper"

import { useEffect, useState } from "react"

import { useMutation, useQuery } from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"

interface IUseGanttCustomQueriesProps {
  projectId: string
  setActiveFilterKeys: (keys: string[]) => void
  setFilterStates: (
    states: Record<string, { enabled: boolean; operator: string; value: string }>,
  ) => void
  setAppliedFilterKeys: (keys: string[]) => void
  setAppliedFilterStates: (
    states: Record<string, { enabled: boolean; operator: string; value: string }>,
  ) => void
  setShowEstTime: (val: boolean) => void
  setShowAssignee: (val: boolean) => void
  setShowProgress: (val: boolean) => void
}

/**
 * Manages saved Gantt custom queries, auto-application from URL `queryId` params,
 * and save/delete mutations with user-facing toast feedback.
 *
 * @param props - Project ID and Gantt filter/display option state setters.
 * @returns Saved queries list, mutations, query applier, save wrapper, and URL query clearer.
 */
export function useGanttCustomQueries({
  projectId,
  setActiveFilterKeys,
  setFilterStates,
  setAppliedFilterKeys,
  setAppliedFilterStates,
  setShowEstTime,
  setShowAssignee,
  setShowProgress,
}: IUseGanttCustomQueriesProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [appliedUrlQueryId, setAppliedUrlQueryId] = useState<string | null>(null)

  const { data: savedQueries = [], refetch: refetchSavedQueries } = useQuery({
    queryKey: [PROJECT_QUERY_KEY.CUSTOM_QUERIES, projectId],
    queryFn: () => customQueryApi.list(projectId),
    enabled: !!projectId,
  })

  const urlQueryId = searchParams.get(QUERY_PARAMS.QUERY_ID)

  useEffect(() => {
    if (urlQueryId && savedQueries.length > 0 && urlQueryId !== appliedUrlQueryId) {
      const matched = savedQueries.find((q) => q.id === urlQueryId)
      if (matched) {
        try {
          const data = JSON.parse(matched.queryData)
          if (data && Array.isArray(data.activeFilterKeys) && data.filterStates) {
            setActiveFilterKeys(data.activeFilterKeys)
            setFilterStates(data.filterStates)
            setAppliedFilterKeys(data.activeFilterKeys)
            setAppliedFilterStates(data.filterStates)

            if (data.options) {
              if (data.options.showEstTime !== undefined) setShowEstTime(data.options.showEstTime)
              if (data.options.showAssignee !== undefined)
                setShowAssignee(data.options.showAssignee)
              if (data.options.showProgress !== undefined)
                setShowProgress(data.options.showProgress)
            }
            setAppliedUrlQueryId(urlQueryId)
            toast.success(i18n.t("project:hooks.gantt.autoAppliedQuery", { name: matched.name }))
          }
        } catch {
          toast.error(i18n.t("project:hooks.gantt.readQueryFailed"))
        }
      }
    }
  }, [
    urlQueryId,
    savedQueries,
    appliedUrlQueryId,
    setActiveFilterKeys,
    setFilterStates,
    setAppliedFilterKeys,
    setAppliedFilterStates,
    setShowEstTime,
    setShowAssignee,
    setShowProgress,
  ])

  const saveQueryMutation = useMutation({
    mutationFn: async (data: { name: string; projectId?: string | null; queryData: string }) => {
      return customQueryApi.create({
        name: data.name,
        type: CUSTOM_QUERY_TYPE.GANTT,
        projectId: data.projectId !== undefined ? data.projectId : projectId,
        queryData: data.queryData,
      })
    },
    onSuccess: () => {
      void refetchSavedQueries()
      toast.success(i18n.t("project:hooks.gantt.saveQuerySuccess"))
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err))
    },
  })

  const deleteQueryMutation = useMutation({
    mutationFn: async (id: string) => {
      return customQueryApi.delete(id)
    },
    onSuccess: (_, deletedId) => {
      void refetchSavedQueries()
      if (urlQueryId === deletedId) {
        const newParams = new URLSearchParams(searchParams)
        newParams.delete("queryId")
        setSearchParams(newParams)
        setAppliedUrlQueryId(null)
      }
      toast.success(i18n.t("project:hooks.gantt.deleteQuerySuccess"))
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err))
    },
  })

  const applySavedQuery = (savedQuery: ICustomQuery) => {
    try {
      const data = JSON.parse(savedQuery.queryData)
      if (data && Array.isArray(data.activeFilterKeys) && data.filterStates) {
        setActiveFilterKeys(data.activeFilterKeys)
        setFilterStates(data.filterStates)
        setAppliedFilterKeys(data.activeFilterKeys)
        setAppliedFilterStates(data.filterStates)

        if (data.options) {
          if (data.options.showEstTime !== undefined) setShowEstTime(data.options.showEstTime)
          if (data.options.showAssignee !== undefined) setShowAssignee(data.options.showAssignee)
          if (data.options.showProgress !== undefined) setShowProgress(data.options.showProgress)
        }

        setAppliedUrlQueryId(savedQuery.id)
        const newParams = new URLSearchParams(searchParams)
        newParams.set("queryId", savedQuery.id)
        setSearchParams(newParams)

        toast.success(i18n.t("project:hooks.gantt.applyQuerySuccess", { name: savedQuery.name }))
      } else {
        toast.error(i18n.t("project:hooks.gantt.invalidQueryData"))
      }
    } catch {
      toast.error(i18n.t("project:hooks.gantt.readQueryFailed"))
    }
  }

  const handleSaveQuery = (data: {
    name: string
    projectId?: string | null
    queryData: string
  }) => {
    saveQueryMutation.mutate(data)
  }

  const clearUrlQueryId = () => {
    if (urlQueryId) {
      const newParams = new URLSearchParams(searchParams)
      newParams.delete("queryId")
      setSearchParams(newParams)
      setAppliedUrlQueryId(null)
    }
  }

  return {
    savedQueries,
    saveQueryMutation,
    deleteQueryMutation,
    applySavedQuery,
    handleSaveQuery,
    clearUrlQueryId,
  }
}
