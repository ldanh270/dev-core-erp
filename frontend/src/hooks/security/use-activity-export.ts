import { EXPORT_STATUS, type IExportStatus } from "@/config/entities/security.config"
import { COMMON_TEXTS } from "@/config/system.config"
import { useLocale } from "@/hooks/use-locale"
import { securityApi } from "@/lib/api/security.api"
import { toast } from "@/lib/toast"
import type { IActivityLogItem, IActivityLogQuery } from "@/types/security.types"
import { buildCSVChunk, buildCSVHeaders, downloadCSVFromChunks } from "@/utils/csv.util"
import { normalizeApiError } from "@/utils/error-helper"
import { EXPORT_FORMAT, type ExportFormat, exportTabularData } from "@/utils/export"
import { formatDateTime } from "@/utils/formatters"

import { useRef, useState } from "react"

// Safety constants
const MAX_EXPORT_ROWS = 50000
const EXPORT_BATCH_SIZE = 500

interface IExportProgress {
  status: IExportStatus
  totalRows: number
  fetchedRows: number
  errorMsg: string | null
}

/**
 * Hook for handling the background export of activity logs to CSV.
 * Fetches data in batches and streams them into CSV chunks to prevent memory/DB overload.
 *
 * @param baseQuery The filter and sorting query to base the export on.
 * @returns State and methods to control the export progress.
 */
export function useActivityExport(
  baseQuery: IActivityLogQuery,
  format: ExportFormat = EXPORT_FORMAT.XLSX,
) {
  const { t, locale } = useLocale()
  const numberLocale = locale === "en" ? "en-US" : "vi-VN"

  const [progress, setProgress] = useState<IExportProgress>({
    status: EXPORT_STATUS.IDLE,
    totalRows: 0,
    fetchedRows: 0,
    errorMsg: null,
  })

  // Keep track of abort controller so we can cancel mid-flight
  const abortControllerRef = useRef<AbortController | null>(null)

  const columns = [
    {
      header: t("security:accessLogs.export.csvHeaders.time"),
      accessor: (log: IActivityLogItem) => formatDateTime(log.createdAt),
    },
    {
      header: t("security:accessLogs.export.csvHeaders.employeeId"),
      accessor: (log: IActivityLogItem) => log.employeeId || COMMON_TEXTS.NOT_AVAILABLE,
    },
    {
      header: t("security:accessLogs.export.csvHeaders.fullName"),
      accessor: (log: IActivityLogItem) => log.employeeName || COMMON_TEXTS.SYSTEM,
    },
    {
      header: t("security:accessLogs.export.csvHeaders.category"),
      accessor: (log: IActivityLogItem) => log.category,
    },
    {
      header: t("security:accessLogs.export.csvHeaders.action"),
      accessor: (log: IActivityLogItem) => log.actionType,
    },
    {
      header: t("security:accessLogs.export.csvHeaders.ipAddress"),
      accessor: (log: IActivityLogItem) => log.ipAddress || COMMON_TEXTS.NOT_AVAILABLE,
    },
    {
      header: t("security:accessLogs.export.csvHeaders.detailsJson"),
      accessor: (log: IActivityLogItem) => {
        if (!log.details) return ""
        try {
          const parsed = typeof log.details === "string" ? JSON.parse(log.details) : log.details
          return JSON.stringify(parsed)
        } catch {
          return typeof log.details === "string" ? log.details : JSON.stringify(log.details)
        }
      },
    },
  ]

  const cancelExport = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setProgress({ status: EXPORT_STATUS.IDLE, totalRows: 0, fetchedRows: 0, errorMsg: null })
  }

  const startExport = async () => {
    if (!baseQuery.fromDate || !baseQuery.toDate) {
      toast.error(t("security:accessLogs.export.toasts.missingDateRange"))
      return
    }

    setProgress({ status: EXPORT_STATUS.COUNTING, totalRows: 0, fetchedRows: 0, errorMsg: null })

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      // Pre-flight count check
      const countResponse = await securityApi.listLogs(
        { ...baseQuery, limit: 1, page: 1 },
        { signal: controller.signal },
      )

      const total = countResponse.meta.total

      if (total === 0) {
        toast.info(t("security:accessLogs.export.toasts.noData"))
        setProgress({ status: EXPORT_STATUS.IDLE, totalRows: 0, fetchedRows: 0, errorMsg: null })
        return
      }

      if (total > MAX_EXPORT_ROWS) {
        const errorMsg = t("security:accessLogs.export.errors.tooManyRows", {
          total: total.toLocaleString(numberLocale),
          max: MAX_EXPORT_ROWS.toLocaleString(numberLocale),
        })
        setProgress({ status: EXPORT_STATUS.ERROR, totalRows: total, fetchedRows: 0, errorMsg })
        return
      }

      // Setup batching
      setProgress({
        status: EXPORT_STATUS.FETCHING,
        totalRows: total,
        fetchedRows: 0,
        errorMsg: null,
      })
      const isXlsx = format === EXPORT_FORMAT.XLSX
      const chunks: string[] = isXlsx ? [] : [buildCSVHeaders(columns)]
      const allLogs: IActivityLogItem[] = []

      let currentPage = 1
      let hasMore = true
      let fetched = 0

      // Fetch sequentially to avoid DB lock
      while (hasMore) {
        // Exit loop if cancelled
        if (controller.signal.aborted) throw new Error("Cancelled")

        const batchResponse = await securityApi.listLogs(
          { ...baseQuery, limit: EXPORT_BATCH_SIZE, page: currentPage },
          { signal: controller.signal },
        )

        const logs = batchResponse.data
        if (logs.length === 0) break // Safety exit

        if (isXlsx) {
          allLogs.push(...logs)
        } else {
          chunks.push(buildCSVChunk(logs, columns))
        }
        fetched += logs.length

        setProgress((prev) => ({ ...prev, fetchedRows: fetched }))

        if (fetched >= total || currentPage >= batchResponse.meta.totalPages) {
          hasMore = false
        } else {
          currentPage++
        }
      }

      // Build and download Blob
      setProgress((prev) => ({ ...prev, status: EXPORT_STATUS.BUILDING }))

      // Allow UI to render the 'building' state before freezing main thread for Blob creation
      await new Promise((resolve) => setTimeout(resolve, 50))

      const dateStamp = new Date().toISOString().slice(0, 10)
      if (isXlsx) {
        await exportTabularData({
          data: allLogs,
          columns,
          filename: `activity_logs_${dateStamp}`,
          format: EXPORT_FORMAT.XLSX,
          sheetName: "Activity Logs",
        })
      } else {
        downloadCSVFromChunks(chunks, `activity_logs_${dateStamp}.csv`)
      }

      setProgress({
        status: EXPORT_STATUS.SUCCESS,
        totalRows: total,
        fetchedRows: total,
        errorMsg: null,
      })
      toast.success(
        t("security:accessLogs.export.toasts.success", {
          total: total.toLocaleString(numberLocale),
        }),
      )

      // Auto reset after 3s
      setTimeout(() => {
        if (abortControllerRef.current === controller) {
          setProgress({ status: EXPORT_STATUS.IDLE, totalRows: 0, fetchedRows: 0, errorMsg: null })
        }
      }, 3000)
    } catch (error: unknown) {
      const apiError = normalizeApiError(error)
      if (apiError.isCanceled || controller.signal.aborted) {
        toast.info(t("security:accessLogs.export.toasts.cancelled"))
      } else {
        toast.error(t("security:accessLogs.export.toasts.error"))
        setProgress((prev) => ({
          ...prev,
          status: EXPORT_STATUS.ERROR,
          errorMsg: t("security:accessLogs.export.errors.fetchFailed"),
        }))
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
      }
    }
  }

  return {
    progress,
    startExport,
    cancelExport,
  }
}
