import {
  CHAT_CONFIG,
  CHAT_MESSAGE_TYPE,
  CHAT_MESSAGE_TYPES,
  MENTION_TYPES,
} from "@/configs/entities/chat.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import type { IChatService } from "@/types/chat.types.ts"
import { CloudinaryUtil } from "@/utils/cloudinary.util.ts"
import { AppError } from "@/utils/error.util.ts"

import type { Response } from "express"
import { z } from "zod"

const createDirectSchema = z.object({
  partnerId: z.string().min(1, "Partner ID is required"),
})

// Group member IDs identify the other employees; the authenticated creator is added by the service.
const createGroupSchema = z.object({
  title: z.string().min(1, "Group title is required").max(CHAT_CONFIG.MAX_GROUP_TITLE_LENGTH),
  participantIds: z
    .array(z.string())
    .min(CHAT_CONFIG.MIN_GROUP_PARTICIPANTS, "At least 2 members are required"),
  avatarUrl: z.string().optional(),
})

const addParticipantsSchema = z.object({
  participantIds: z.array(z.string().min(1)).min(1).max(CHAT_CONFIG.MAX_GROUP_MEMBERS),
})

const mentionItemSchema = z.object({
  type: z.enum(MENTION_TYPES),
  id: z.string(),
  label: z.string(),
  metadata: z
    .object({
      code: z.string().optional(),
      status: z.string().optional(),
      priority: z.string().optional(),
    })
    .optional(),
})

// Empty text is allowed here so attachment-only messages can be sent; the service requires text or a file URL.
const sendMessageSchema = z.object({
  content: z.string().max(CHAT_CONFIG.MAX_MESSAGE_LENGTH).optional().default(""),
  type: z.enum(CHAT_MESSAGE_TYPES).optional().default(CHAT_MESSAGE_TYPE.TEXT),
  fileUrl: z.string().optional(),
  fileName: z.string().optional(),
  fileSize: z.number().optional(),
  mentions: z.array(mentionItemSchema).optional(),
})

const editMessageSchema = z.object({
  content: z.string().min(1).max(CHAT_CONFIG.MAX_MESSAGE_LENGTH),
})

const setMessagePinnedSchema = z.object({
  isPinned: z.boolean(),
})

const forwardMessageSchema = z.object({
  conversationIds: z.array(z.string().min(1)).min(1).max(CHAT_CONFIG.MAX_FORWARD_CONVERSATIONS),
})

const updateSettingsSchema = z.object({
  isPinned: z.boolean().optional(),
  isMuted: z.boolean().optional(),
  isRestricted: z.boolean().optional(),
})

/**
 * Controller handling chat HTTP endpoints.
 * Authenticated identity always comes from `req.user`; request bodies cannot choose the acting employee.
 * Successful handlers return the standard `{ data, error }` response envelope.
 */
export class ChatController {
  /** Inject the business layer so HTTP parsing remains separate from chat rules and persistence. */
  constructor(private readonly service: IChatService) {}

  /**
   * GET /api/chat/conversations
   * Retrieves all conversations for the authenticated employee.
   */
  getMyConversations = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const data = await this.service.getMyConversations(employeeId)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * GET /api/chat/conversations/:id
   * Retrieves conversation metadata and participant list.
   */
  getConversationDetail = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const id = String(req.params.id)
    const data = await this.service.getConversationDetail(id, employeeId)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * POST /api/chat/conversations/direct
   * Initiates or returns an existing 1-1 conversation.
   */
  createDirectConversation = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const { partnerId } = createDirectSchema.parse(req.body)
    const data = await this.service.getOrCreateDirectConversation(employeeId, partnerId)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * POST /api/chat/conversations/group
   * Creates a new multi-member group conversation.
   */
  createGroupConversation = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const validated = createGroupSchema.parse(req.body)
    const data = await this.service.createGroupConversation(employeeId, validated)
    res.status(HttpStatusCode.CREATED).json({ data, error: null })
  }

  /**
   * POST /api/chat/conversations/:id/participants
   * Adds active employees to a group conversation.
   */
  addParticipants = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const { participantIds } = addParticipantsSchema.parse(req.body)
    const id = String(req.params.id)
    const data = await this.service.addParticipants(id, employeeId, participantIds)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * GET /api/chat/conversations/:id/messages
   * Loads message history with optional cursor pagination.
   */
  getMessages = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const id = String(req.params.id)
    const limit = req.query.limit ? Number(req.query.limit) : CHAT_CONFIG.DEFAULT_PAGE_SIZE
    const beforeCursor =
      typeof req.query.beforeCursor === "string" ? req.query.beforeCursor : undefined

    const data = await this.service.getMessages(id, employeeId, limit, beforeCursor)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * GET /api/chat/conversations/:id/messages/search?q=...
   * Searches message history for the authenticated conversation participant.
   * The service trims the query and returns an empty list for a blank search.
   */
  searchMessages = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const id = String(req.params.id)
    const query = typeof req.query.q === "string" ? req.query.q : ""
    const data = await this.service.searchMessages(id, employeeId, query)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * POST /api/chat/conversations/:id/messages
   * Sends a message with text, media attachments, or structured mentions.
   */
  sendMessage = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const id = String(req.params.id)
    const validated = sendMessageSchema.parse(req.body)
    const data = await this.service.sendMessage(id, employeeId, validated)
    res.status(HttpStatusCode.CREATED).json({ data, error: null })
  }

  /**
   * PATCH /api/chat/messages/:messageId
   * Edits the text of a message sent by the authenticated employee.
   */
  editMessage = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const { content } = editMessageSchema.parse(req.body)
    const data = await this.service.editMessage(String(req.params.messageId), employeeId, content)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * DELETE /api/chat/messages/:messageId
   * Recalls the authenticated employee's message for all conversation participants.
   */
  recallMessage = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const data = await this.service.recallMessage(String(req.params.messageId), employeeId)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * PATCH /api/chat/messages/:messageId/pin
   * Sets the shared pin state for an active conversation message.
   */
  setMessagePinned = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const { isPinned } = setMessagePinnedSchema.parse(req.body)
    const data = await this.service.setMessagePinned(
      String(req.params.messageId),
      employeeId,
      isPinned,
    )
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * POST /api/chat/messages/:messageId/forward
   * Copies a visible message into one or more accessible conversations.
   */
  forwardMessage = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const { conversationIds } = forwardMessageSchema.parse(req.body)
    const data = await this.service.forwardMessage(
      String(req.params.messageId),
      employeeId,
      conversationIds,
    )
    res.status(HttpStatusCode.CREATED).json({ data, error: null })
  }

  /**
   * POST /api/chat/conversations/:id/read
   * Marks all messages up to the present as read.
   */
  markAsRead = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const id = String(req.params.id)
    await this.service.markAsRead(id, employeeId)
    res.status(HttpStatusCode.OK).json({ data: { success: true }, error: null })
  }

  /**
   * PATCH /api/chat/conversations/:id/settings
   * Updates participant preferences (isPinned, isMuted, isRestricted).
   */
  updateSettings = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const id = String(req.params.id)
    const validated = updateSettingsSchema.parse(req.body)
    await this.service.updateParticipantSettings(id, employeeId, validated)
    res.status(HttpStatusCode.OK).json({ data: { success: true }, error: null })
  }

  /**
   * DELETE /api/chat/conversations/:id
   * Soft deletes or hides conversation for the current employee.
   */
  deleteConversation = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const id = String(req.params.id)
    await this.service.deleteConversationForEmployee(id, employeeId)
    res.status(HttpStatusCode.OK).json({ data: { success: true }, error: null })
  }

  /**
   * POST /api/chat/upload
   * Uploads an image or file attachment to Cloudinary for chat message inclusion.
   * Multer supplies the in-memory file buffer; only the URL and metadata are returned to the client.
   */
  uploadAttachment = async (req: IAuthRequest, res: Response): Promise<void> => {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    if (!req.file) {
      throw new AppError("No file uploaded", HttpStatusCode.BAD_REQUEST, ErrorLayer.CONTROLLER)
    }

    const isImage = req.file.mimetype.startsWith("image/")
    const { url } = await CloudinaryUtil.uploadStream(req.file.buffer, {
      folder: "devcore/chat_attachments",
      resource_type: isImage ? "image" : "auto",
      public_id: `chat_${Date.now()}_${employeeId}`,
      overwrite: true,
    })

    res.status(HttpStatusCode.OK).json({
      data: {
        fileUrl: url,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        type: isImage ? CHAT_MESSAGE_TYPE.IMAGE : CHAT_MESSAGE_TYPE.FILE,
      },
      error: null,
    })
  }

  /**
   * GET /api/chat/mentions/employees?q=...
   * Autocomplete query for @ mention syntax (Employees)
   */
  searchMentionEmployees = async (req: IAuthRequest, res: Response): Promise<void> => {
    const q = typeof req.query.q === "string" ? req.query.q : ""
    const limit = req.query.limit ? Number(req.query.limit) : CHAT_CONFIG.MENTION_SUGGESTION_LIMIT
    const data = await this.service.searchMentionEmployees(q, limit)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * GET /api/chat/mentions/projects?q=...
   * Autocomplete query for # mention syntax (Projects)
   */
  searchMentionProjects = async (req: IAuthRequest, res: Response): Promise<void> => {
    const q = typeof req.query.q === "string" ? req.query.q : ""
    const limit = req.query.limit ? Number(req.query.limit) : CHAT_CONFIG.MENTION_SUGGESTION_LIMIT
    const data = await this.service.searchMentionProjects(q, limit)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * GET /api/chat/mentions/tasks?q=...&projectId=...
   * Autocomplete query for ! mention syntax (Tasks)
   */
  searchMentionTasks = async (req: IAuthRequest, res: Response): Promise<void> => {
    const q = typeof req.query.q === "string" ? req.query.q : ""
    const limit = req.query.limit ? Number(req.query.limit) : CHAT_CONFIG.MENTION_SUGGESTION_LIMIT
    const projectId = typeof req.query.projectId === "string" ? req.query.projectId : undefined
    const data = await this.service.searchMentionTasks(q, limit, projectId)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }
}
