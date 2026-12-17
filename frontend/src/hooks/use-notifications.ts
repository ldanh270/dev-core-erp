import { API_BASE_URL, API_ENDPOINTS } from "@/config/api.config"
import { NOTIFICATION_TYPE } from "@/config/entities/notification.config"
import { i18n } from "@/i18n"
import apiClient from "@/lib/api-client"
import { routerNavigate } from "@/lib/router-navigator"
import { toast } from "@/lib/toast"
import { useAuthStore } from "@/store/auth-store"
import type { INotificationItem, INotificationListResponse } from "@/types/notification.types"

import { useCallback, useEffect, useRef, useState } from "react"

/**
 * Keeps the notification bell synchronized with the persisted inbox and live SSE events.
 *
 * @returns Inbox items, unread badge count, loading indicator, and optimistic inbox actions.
 */
export function useNotifications() {
  const { isAuthenticated } = useAuthStore()
  const [notifications, setNotifications] = useState<INotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState<number>(0)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const isMountedRef = useRef(true)
  // Tracks the latest inbox request so stale responses cannot overwrite newer state.
  const latestFetchRef = useRef(0)

  /** Refreshes inbox contents and the authoritative unread count from the server. */
  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return

    const requestId = ++latestFetchRef.current
    setIsLoading(true)

    try {
      const response = await apiClient.get<{
        data: INotificationListResponse
        error: null | { message: string }
      }>(API_ENDPOINTS.NOTIFICATIONS.BASE)

      if (response.data.data && isMountedRef.current && requestId === latestFetchRef.current) {
        setNotifications(response.data.data.notifications)
        setUnreadCount(response.data.data.unreadCount)
      }
    } catch (error) {
      console.error("Failed to load notifications:", error)
    } finally {
      if (isMountedRef.current && requestId === latestFetchRef.current) setIsLoading(false)
    }
  }, [isAuthenticated])

  /**
   * Optimistically marks one notification as read and reconciles the inbox on failure.
   *
   * @param id - CUID of the notification to mark read.
   */
  const markAsRead = useCallback(
    async (id: string) => {
      setNotifications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))

      try {
        await apiClient.patch(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(id))
      } catch (error) {
        console.error("Failed to mark notification as read:", error)
        void fetchNotifications()
      }
    },
    [fetchNotifications],
  )

  /** Optimistically marks all inbox notifications as read and reconciles on failure. */
  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
    setUnreadCount(0)

    try {
      await apiClient.patch(API_ENDPOINTS.NOTIFICATIONS.READ_ALL)
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error)
      void fetchNotifications()
    }
  }, [fetchNotifications])

  /**
   * Optimistically removes a notification from the employee's inbox and reconciles on failure.
   *
   * @param id - CUID of the notification to dismiss.
   */
  const deleteNotification = useCallback(
    async (id: string) => {
      const target = notifications.find((n) => n.id === id)

      setNotifications((prev) => prev.filter((item) => item.id !== id))

      if (target && !target.read) {
        setUnreadCount((prev) => Math.max(0, prev - 1))
      }

      try {
        await apiClient.delete(API_ENDPOINTS.NOTIFICATIONS.DELETE(id))
      } catch (error) {
        console.error("Failed to delete notification:", error)
        void fetchNotifications()
      }
    },
    [notifications, fetchNotifications],
  )

  useEffect(() => {
    isMountedRef.current = true
    const latestFetch = latestFetchRef
    void fetchNotifications()

    return () => {
      isMountedRef.current = false
      latestFetch.current++
    }
  }, [fetchNotifications])

  // Native Browser EventSource for Real-Time SSE (authenticated via HTTP-only cookie)
  useEffect(() => {
    if (!isAuthenticated) return

    const streamUrl = `${API_BASE_URL}${API_ENDPOINTS.NOTIFICATIONS.STREAM}`

    let eventSource: EventSource | null = null

    try {
      eventSource = new EventSource(streamUrl, { withCredentials: true })

      const receivedIds = new Set<string>()
      eventSource.onopen = () => {
        // Recover persisted notifications sent while this connection was offline.
        void fetchNotifications()
      }

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as INotificationItem & { type?: string }

          if (data?.id && data.title && !receivedIds.has(data.id)) {
            receivedIds.add(data.id)
            // The server is authoritative for unread totals and recipient-specific state.
            void fetchNotifications()

            // Pop up immediate top-right toast notification
            const showToast =
              data.type === NOTIFICATION_TYPE.SUCCESS
                ? toast.success
                : data.type === NOTIFICATION_TYPE.WARNING
                  ? toast.warning
                  : data.type === NOTIFICATION_TYPE.ERROR
                    ? toast.error
                    : toast.info

            const link = data.link

            showToast(data.title, {
              description: data.message,
              duration: 6000,
              action: link
                ? {
                    label: i18n.t("chat:notifications.viewAction"),
                    onClick: () => routerNavigate(link),
                  }
                : undefined,
            })
          }
        } catch {
          // Ignore non-json or handshake keep-alive messages
        }
      }

      eventSource.onerror = (error) => {
        console.warn("EventSource notification stream error / reconnecting...", error)
      }
    } catch (err) {
      console.error("Failed to initialize EventSource:", err)
    }

    return () => {
      if (eventSource) {
        eventSource.close()
        eventSource = null
      }
    }
  }, [isAuthenticated, fetchNotifications])

  return {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refetch: fetchNotifications,
  }
}
