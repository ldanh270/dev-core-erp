import { CHAT_CONFIG, CHAT_MESSAGE_TYPE } from "@/config/entities/chat.config"
import { CHAT_QUERY_KEYS } from "@/hooks/chat/chat-query-keys"
import { useLocale } from "@/hooks/use-locale"
import { chatApi } from "@/lib/chat-api"
import type { IChatMessageDto } from "@/types/chat.types"

import { useEffect, useMemo, useState } from "react"

import { useQuery } from "@tanstack/react-query"

/**
 * Message search result entity enriched with parsed plain-text preview.
 */
export interface IConversationMessageSearchResult extends IChatMessageDto {
  /** Formatted plain-text snippet without markdown or mention tokens. */
  preview: string
}

/**
 * Debounces message search input and queries the backend for matching messages in a conversation.
 *
 * @param conversationId Unique identifier of the conversation to search within
 * @returns State and list of matched messages
 */
export function useConversationMessageSearch(conversationId: string) {
  const { t } = useLocale()
  const [messageQuery, setMessageQuery] = useState("")
  const [debouncedMessageQuery, setDebouncedMessageQuery] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedMessageQuery(messageQuery.trim())
    }, CHAT_CONFIG.MESSAGE_SEARCH_DEBOUNCE_MS)

    return () => {
      clearTimeout(timer)
    }
  }, [messageQuery])

  const messageSearchQuery = useQuery({
    queryKey: CHAT_QUERY_KEYS.SEARCH_MESSAGES(conversationId, debouncedMessageQuery),
    queryFn: () => chatApi.searchMessages(conversationId, debouncedMessageQuery),
    enabled: debouncedMessageQuery.length >= CHAT_CONFIG.MIN_SEARCH_QUERY_LENGTH,
  })

  const messages = useMemo<IConversationMessageSearchResult[]>(() => {
    const previewLabels: IMessagePreviewLabels = {
      sentImage: t("chat:preview.sentImage"),
      sentFile: t("chat:preview.sentFile"),
    }

    return (
      messageSearchQuery.data?.map((message) => ({
        ...message,
        preview: getMessagePreview(message, previewLabels),
      })) ?? []
    )
  }, [messageSearchQuery.data, t])

  return {
    messageQuery,
    setMessageQuery,
    debouncedMessageQuery,
    isFetching: messageSearchQuery.isFetching,
    isError: messageSearchQuery.isError,
    messages,
  }
}

interface IMessagePreviewLabels {
  sentImage: string
  sentFile: string
}

/**
 * Builds a readable search-result preview from text or attachment metadata.
 * Strips mention markdown syntax (@[name](emp:id)) for plain display.
 *
 * @param message Raw message data
 * @param labels Localized fallback labels for media attachments
 * @returns Plain-text preview string
 */
function getMessagePreview(message: IChatMessageDto, labels: IMessagePreviewLabels): string {
  if (message.content) {
    return message.content.replace(/[@#!]\[(.+?)\]\((?:emp|proj|task):[^)]+\)/g, "$1")
  }
  if (message.type === CHAT_MESSAGE_TYPE.IMAGE) return labels.sentImage
  if (message.type === CHAT_MESSAGE_TYPE.FILE) return message.fileName || labels.sentFile
  return ""
}
