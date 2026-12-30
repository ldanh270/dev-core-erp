import { NOTIFICATION_STREAM_CONFIG } from "@/configs/entities/notification.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createNotificationSchema,
  notificationIdParamSchema,
  notificationQuerySchema,
} from "@/schemas/notification.schema.ts"
import { IApiResponse } from "@/types"
import {
  INotification,
  INotificationService,
  IPaginatedNotifications,
} from "@/types/notification.types.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import { Response } from "express"

/**
 * HTTP controller for user notifications and real-time Server-Sent Events (SSE) delivery.
 *
 * @layer Controller
 */
export class NotificationController {
  constructor(private readonly service: INotificationService) {}

  /** Lists paginated notifications for the authenticated recipient. */
  list = async (
    req: IAuthRequest,
    res: Response<IApiResponse<IPaginatedNotifications>>,
  ): Promise<Response> => {
    const empId = requireAuthenticatedEmployeeId(req)
    const query = notificationQuerySchema.parse(req.query)
    const result = await this.service.listNotifications(empId, query)
    return res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Fetches a single notification belonging to the authenticated recipient. */
  getOne = async (
    req: IAuthRequest,
    res: Response<IApiResponse<INotification>>,
  ): Promise<Response> => {
    const empId = requireAuthenticatedEmployeeId(req)
    const { id } = notificationIdParamSchema.parse(req.params)
    const notification = await this.service.getNotification(id, empId)
    return res.status(HttpStatusCode.OK).json({ data: notification, error: null })
  }

  /** Creates a new notification and broadcasts it to subscribed SSE clients. */
  create = async (
    req: IAuthRequest,
    res: Response<IApiResponse<INotification>>,
  ): Promise<Response> => {
    requireAuthenticatedEmployeeId(req)
    const data = createNotificationSchema.parse(req.body)
    const notification = await this.service.createNotification(data)
    return res.status(HttpStatusCode.CREATED).json({ data: notification, error: null })
  }

  /** Marks one recipient notification as read. */
  markAsRead = async (
    req: IAuthRequest,
    res: Response<IApiResponse<INotification>>,
  ): Promise<Response> => {
    const empId = requireAuthenticatedEmployeeId(req)
    const { id } = notificationIdParamSchema.parse(req.params)
    const updated = await this.service.markAsRead(id, empId)
    return res.status(HttpStatusCode.OK).json({ data: updated, error: null })
  }

  /** Marks every unread notification for the authenticated recipient as read. */
  markAllAsRead = async (
    req: IAuthRequest,
    res: Response<IApiResponse<{ updatedCount: number }>>,
  ): Promise<Response> => {
    const empId = requireAuthenticatedEmployeeId(req)
    const result = await this.service.markAllAsRead(empId)
    return res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Dismisses/hides one notification from the authenticated recipient's inbox. */
  delete = async (
    req: IAuthRequest,
    res: Response<IApiResponse<{ success: boolean }>>,
  ): Promise<Response> => {
    const empId = requireAuthenticatedEmployeeId(req)
    const { id } = notificationIdParamSchema.parse(req.params)
    await this.service.deleteNotification(id, empId)
    return res.status(HttpStatusCode.OK).json({ data: { success: true }, error: null })
  }

  /** Returns the authenticated recipient's current unread notification badge count. */
  getUnreadCount = async (
    req: IAuthRequest,
    res: Response<IApiResponse<{ count: number }>>,
  ): Promise<Response> => {
    const empId = requireAuthenticatedEmployeeId(req)
    const count = await this.service.getUnreadCount(empId)
    return res.status(HttpStatusCode.OK).json({ data: { count }, error: null })
  }

  /**
   * Opens a persistent Server-Sent Events (SSE) stream for live notification delivery
   * with periodic keep-alive comments and automatic cleanup on client disconnect.
   */
  stream = (req: IAuthRequest, res: Response): void => {
    const empId = requireAuthenticatedEmployeeId(req)

    res.setHeader("Content-Type", "text/event-stream")
    res.setHeader("Cache-Control", "no-cache, no-transform")
    res.setHeader("Connection", "keep-alive")
    res.setHeader("X-Accel-Buffering", "no")
    res.flushHeaders()

    res.write(`data: ${JSON.stringify({ type: "connected" })}\n\n`)

    const unsubscribe = this.service.subscribeToStream(empId, (notification) => {
      res.write(`data: ${JSON.stringify(notification)}\n\n`)
    })

    const keepAliveTimer = setInterval(() => {
      res.write(": keep-alive\n\n")
    }, NOTIFICATION_STREAM_CONFIG.KEEP_ALIVE_INTERVAL_MS)

    req.on("close", () => {
      clearInterval(keepAliveTimer)
      unsubscribe()
    })
  }
}
