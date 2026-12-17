import { CHAT_CONFIG, CHAT_STREAM_EVENT } from "@/config/entities/chat.config"
import { i18n } from "@/i18n"
import { chatApi } from "@/lib/chat-api"
import { toast } from "@/lib/toast"
import { useAuthStore } from "@/store/auth-store"
import type {
  IConversationSummaryDto,
  IForwardMessageDto,
  ISendMessageDto,
} from "@/types/chat.types"

import { useCallback } from "react"

import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query"

import { getChatApiErrorMessage } from "./chat-api-error"
import { applyMessageEvent } from "./chat-message-cache"
import { CHAT_QUERY_KEYS } from "./chat-query-keys"

const MESSAGE_PAGE_SIZE = CHAT_CONFIG.DEFAULT_PAGE_SIZE

/**
 * Loads conversation history in backward pages and exposes message and read-state mutations.
 * Memoizes mutation dispatchers with useCallback for stable reference identity.
 *
 * @param conversationId ID of the active conversation to load messages for
 * @returns Query data, pagination triggers, and message mutation handlers
 */
export function useChatMessages(conversationId?: string) {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()

  const messagesQuery = useInfiniteQuery({
    queryKey: CHAT_QUERY_KEYS.MESSAGES(conversationId || ""),
    queryFn: ({ pageParam }) =>
      conversationId
        ? chatApi.getMessages(conversationId, MESSAGE_PAGE_SIZE, pageParam)
        : Promise.resolve([]),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.length === MESSAGE_PAGE_SIZE ? lastPage[0]?.id : undefined,
    enabled: !!conversationId,
    staleTime: 1000 * 10,
  })
  const messages = messagesQuery.data?.pages.slice().reverse().flat() ?? []

  const sendMutation = useMutation({
    mutationFn: (dto: ISendMessageDto) => {
      if (!conversationId) throw new Error("Conversation ID is required")
      return chatApi.sendMessage(conversationId, dto)
    },
    onSuccess: (message) => {
      applyMessageEvent(queryClient, { type: CHAT_STREAM_EVENT.CREATED, message }, user?.id)
    },
    onError: (error: unknown) => {
      toast.error(getChatApiErrorMessage(error, i18n.t("chat:toasts.sendMessageError")))
    },
  })

  const editMessageMutation = useMutation({
    mutationFn: ({ messageId, content }: { messageId: string; content: string }) =>
      chatApi.editMessage(messageId, content),
    onSuccess: (message) => {
      applyMessageEvent(queryClient, { type: CHAT_STREAM_EVENT.UPDATED, message }, user?.id)
    },
    onError: (error: unknown) => {
      toast.error(getChatApiErrorMessage(error, i18n.t("chat:toasts.editMessageError")))
    },
  })

  const recallMessageMutation = useMutation({
    mutationFn: (messageId: string) => chatApi.recallMessage(messageId),
    onSuccess: (message) => {
      applyMessageEvent(queryClient, { type: CHAT_STREAM_EVENT.RECALLED, message }, user?.id)
    },
    onError: (error: unknown) => {
      toast.error(getChatApiErrorMessage(error, i18n.t("chat:toasts.recallMessageError")))
    },
  })

  const pinMessageMutation = useMutation({
    mutationFn: ({ messageId, isPinned }: { messageId: string; isPinned: boolean }) =>
      chatApi.setMessagePinned(messageId, isPinned),
    onSuccess: (message) => {
      applyMessageEvent(queryClient, { type: CHAT_STREAM_EVENT.UPDATED, message }, user?.id)
    },
    onError: (error: unknown) => {
      toast.error(getChatApiErrorMessage(error, i18n.t("chat:toasts.pinMessageError")))
    },
  })

  const forwardMessageMutation = useMutation({
    mutationFn: ({ messageId, ...dto }: { messageId: string } & IForwardMessageDto) =>
      chatApi.forwardMessage(messageId, dto),
    onSuccess: (messages) => {
      messages.forEach((message) => {
        applyMessageEvent(queryClient, { type: CHAT_STREAM_EVENT.CREATED, message }, user?.id)
      })
      toast.success(i18n.t("chat:toasts.forwardMessageSuccess"))
    },
    onError: (error: unknown) => {
      toast.error(getChatApiErrorMessage(error, i18n.t("chat:toasts.forwardMessageError")))
    },
  })

  const markReadMutation = useMutation({
    mutationFn: () => {
      if (!conversationId) return Promise.resolve()
      return chatApi.markAsRead(conversationId)
    },
    onSuccess: () => {
      queryClient.setQueryData<IConversationSummaryDto[]>(CHAT_QUERY_KEYS.CONVERSATIONS, (old) => {
        if (!old) return old
        return old.map((conversation) =>
          conversation.id === conversationId ? { ...conversation, unreadCount: 0 } : conversation,
        )
      })
    },
  })

  const editMessage = useCallback(
    (messageId: string, content: string) => {
      editMessageMutation.mutate({ messageId, content })
    },
    [editMessageMutation],
  )

  const recallMessage = useCallback(
    (messageId: string) => {
      recallMessageMutation.mutate(messageId)
    },
    [recallMessageMutation],
  )

  const setMessagePinned = useCallback(
    (messageId: string, isPinned: boolean) => {
      pinMessageMutation.mutate({ messageId, isPinned })
    },
    [pinMessageMutation],
  )

  const forwardMessage = useCallback(
    (messageId: string, conversationIds: string[]) => {
      forwardMessageMutation.mutate({ messageId, conversationIds })
    },
    [forwardMessageMutation],
  )

  const markAsRead = useCallback(() => {
    markReadMutation.mutate()
  }, [markReadMutation])

  return {
    ...messagesQuery,
    data: messages,
    fetchPreviousPage: messagesQuery.fetchNextPage,
    hasPreviousPage: messagesQuery.hasNextPage,
    isFetchingPreviousPage: messagesQuery.isFetchingNextPage,
    sendMessage: sendMutation.mutateAsync,
    isSending: sendMutation.isPending,
    editMessage,
    recallMessage,
    setMessagePinned,
    forwardMessage,
    isMessageActionPending:
      editMessageMutation.isPending ||
      recallMessageMutation.isPending ||
      pinMessageMutation.isPending ||
      forwardMessageMutation.isPending,
    markAsRead,
  }
}
