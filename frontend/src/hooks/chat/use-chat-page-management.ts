import { ROUTES } from "@/config/routes.config"
import {
  useChatConversations,
  useChatMessages,
  useChatRealtime,
  useCreateDirectChat,
  useCreateGroupChat,
} from "@/hooks/chat/use-chat"
import { routerNavigate } from "@/lib/router-navigator"
import type { IChatMessageDto, IConversationSummaryDto, ISendMessageDto } from "@/types/chat.types"

import { useCallback, useEffect, useState } from "react"

import { useParams } from "react-router-dom"

/**
 * Return contract for {@link useChatPageManagement}.
 */
export interface IUseChatPageManagementReturn {
  conversationId: string | undefined
  isNewChatModalOpen: boolean
  conversations: IConversationSummaryDto[]
  isLoadingConversations: boolean
  activeConversation: IConversationSummaryDto | undefined
  messages: IChatMessageDto[]
  isLoadingMessages: boolean
  onlineEmployeeIds: string[]
  typingEmployeeIds: string[]
  readAtByEmployeeId: Record<string, string>
  deliveredMessageIds: string[]
  sendTyping: (isTyping: boolean) => void
  hasPreviousPage: boolean
  isFetchingPreviousPage: boolean
  fetchPreviousPage: () => Promise<unknown>
  editMessage: (messageId: string, content: string) => void
  recallMessage: (messageId: string) => void
  setMessagePinned: (messageId: string, isPinned: boolean) => void
  forwardMessage: (messageId: string, conversationIds: string[]) => void
  handleSelectConversation: (id: string) => void
  handleOpenNewChatModal: () => void
  handleCloseNewChatModal: () => void
  handleCreateDirect: (partnerId: string) => Promise<void>
  handleCreateGroup: (data: { title: string; participantIds: string[] }) => Promise<void>
  handleSendMessage: (data: ISendMessageDto) => Promise<void>
}

/**
 * Custom hook encapsulating the ChatPage logic, state, and coordination.
 * Handles active conversation routing, realtime events, message mutations,
 * and dialog workflows according to Tier 1 orchestration rules.
 *
 * @returns Chat page state, realtime status vectors, and memoized action handlers
 */
export function useChatPageManagement(): IUseChatPageManagementReturn {
  const { id: conversationId } = useParams<{ id?: string }>()
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false)

  /** Retrieve conversations and maintain the active chat WebSocket. */
  const { data: conversations = [], isLoading: isLoadingConversations } = useChatConversations()

  /** Active conversation messages and send mutation. */
  const {
    data: messages = [],
    isLoading: isLoadingMessages,
    sendMessage,
    editMessage,
    recallMessage,
    setMessagePinned,
    forwardMessage,
    markAsRead,
    fetchPreviousPage,
    hasPreviousPage,
    isFetchingPreviousPage,
  } = useChatMessages(conversationId)

  const {
    onlineEmployeeIds,
    typingEmployeeIds,
    readAtByEmployeeId,
    deliveredMessageIds,
    sendTyping,
  } = useChatRealtime(conversationId)

  /** Creation mutations. */
  const createDirectMutation = useCreateDirectChat()
  const createGroupMutation = useCreateGroupChat()

  /** Selected conversation summary object. */
  const activeConversation = conversations.find((c) => c.id === conversationId)

  /** Auto mark as read on open. */
  useEffect(() => {
    if (conversationId) {
      markAsRead()
    }
  }, [conversationId, markAsRead])

  /** The route ID is the source of truth for the active chat and drives the message query above. */
  const handleSelectConversation = useCallback((id: string) => {
    routerNavigate(`${ROUTES.CHAT.BASE}/${id}`)
  }, [])

  const handleOpenNewChatModal = useCallback(() => {
    setIsNewChatModalOpen(true)
  }, [])

  const handleCloseNewChatModal = useCallback(() => {
    setIsNewChatModalOpen(false)
  }, [])

  const handleCreateDirect = useCallback(
    async (partnerId: string) => {
      const conv = await createDirectMutation.mutateAsync({ partnerId })
      if (conv?.id) {
        routerNavigate(`${ROUTES.CHAT.BASE}/${conv.id}`)
      }
    },
    [createDirectMutation],
  )

  const handleCreateGroup = useCallback(
    async (data: { title: string; participantIds: string[] }) => {
      const conv = await createGroupMutation.mutateAsync(data)
      if (conv?.id) {
        routerNavigate(`${ROUTES.CHAT.BASE}/${conv.id}`)
      }
    },
    [createGroupMutation],
  )

  const handleSendMessage = useCallback(
    async (data: ISendMessageDto) => {
      await sendMessage(data)
    },
    [sendMessage],
  )

  return {
    conversationId,
    isNewChatModalOpen,
    conversations,
    isLoadingConversations,
    activeConversation,
    messages,
    isLoadingMessages,
    onlineEmployeeIds,
    typingEmployeeIds,
    readAtByEmployeeId,
    deliveredMessageIds,
    sendTyping,
    hasPreviousPage,
    isFetchingPreviousPage,
    fetchPreviousPage,
    editMessage,
    recallMessage,
    setMessagePinned,
    forwardMessage,
    handleSelectConversation,
    handleOpenNewChatModal,
    handleCloseNewChatModal,
    handleCreateDirect,
    handleCreateGroup,
    handleSendMessage,
  }
}
