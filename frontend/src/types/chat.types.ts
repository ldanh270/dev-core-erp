import type {
  IChatMessageType,
  IChatStreamEventType,
  IConversationType,
  IMentionType,
} from "@/config/entities/chat.config"

/**
 * Browser-facing chat DTOs use serialized ISO date strings, unlike backend service DTOs.
 * Keep these shapes aligned with `backend/src/types/chat.types.ts`.
 */
export interface IChatMessageMention {
  /** Entity category associated with the `@`, `#`, or `!` token in message content. */
  type: IMentionType
  id: string
  label: string
  metadata?: {
    code?: string
    status?: string
    priority?: string
  }
}

/** Participant profile and read watermark returned with a conversation summary. */
export interface IConversationParticipantDto {
  /** Membership-row ID, not the employee ID. */
  id: string
  employeeId: string
  fullName: string
  username: string
  avatarUrl?: string | null
  joinedAt: string
  lastReadAt: string
}

/** Serialized chat message returned by REST endpoints and Socket.IO events. */
export interface IChatMessageDto {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  senderAvatar?: string | null
  content: string
  type: IChatMessageType
  /** Serialized attachment metadata; absent for text-only messages. */
  fileUrl?: string | null
  fileName?: string | null
  fileSize?: number | null
  mentions?: IChatMessageMention[] | null
  /** Recalled messages are rendered as a placeholder with their original payload redacted. */
  isRecalled: boolean
  /** Message pin state is shared with every member of the conversation. */
  isPinned: boolean
  pinnedAt?: string | null
  createdAt: string
  updatedAt: string
}

/** Chat message lifecycle events received from the Socket.IO server. */
export type ChatStreamEventType = IChatStreamEventType

/** Event envelope used by the authenticated chat Socket.IO channel. */
export interface IChatStreamEvent {
  type: ChatStreamEventType
  message: IChatMessageDto
}

/**
 * Conversation list/detail DTO.
 * Preference and unread fields are calculated for the signed-in employee's membership.
 */
export interface IConversationSummaryDto {
  id: string
  type: IConversationType
  title: string
  avatarUrl?: string | null
  unreadCount: number
  /** Preferences are specific to the current employee's membership. */
  isPinned?: boolean
  isMuted?: boolean
  isRestricted?: boolean
  lastMessage?: IChatMessageDto | null
  participants: IConversationParticipantDto[]
  createdAt: string
  updatedAt: string
}

/** Partial update to the signed-in employee's preferences for one conversation. */
export interface IUpdateParticipantSettingsDto {
  isPinned?: boolean
  isMuted?: boolean
  isRestricted?: boolean
}

/** Request payload for creating or opening a direct conversation. */
export interface ICreateDirectConversationDto {
  /** Employee to chat with; the signed-in employee is inferred by the backend. */
  partnerId: string
}

/** Group creation payload; the backend adds the creator as a participant. */
export interface ICreateGroupConversationDto {
  title: string
  participantIds: string[]
  avatarUrl?: string
}

/** Request payload for adding employees to an existing group conversation. */
export interface IAddChatParticipantsDto {
  /** Employee IDs to add to an existing group. */
  participantIds: string[]
}

/** Message payload accepted by the chat API; the backend validates content and membership. */
export interface ISendMessageDto {
  content: string
  type?: IChatMessageType
  fileUrl?: string
  fileName?: string
  fileSize?: number
  mentions?: IChatMessageMention[]
}

/** Existing conversation IDs that should receive a new copy of the source message. */
export interface IForwardMessageDto {
  conversationIds: string[]
}

/** Lightweight employee option returned by `@` autocomplete. */
export interface IMentionEmployeeItem {
  id: string
  fullName: string
  username: string
  avatarUrl?: string | null
  position?: string | null
}

/** Lightweight project option returned by `#` autocomplete. */
export interface IMentionProjectItem {
  id: string
  name: string
  status: string
  techStack: string[]
}

/** Lightweight task option returned by `!` autocomplete. */
export interface IMentionTaskItem {
  id: string
  title: string
  status: string
  priority: string
  projectId: string
  projectName?: string
}
