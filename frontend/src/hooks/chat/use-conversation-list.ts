import { useConfirm } from "@/components/common"
import {
  CHAT_CONVERSATION_FILTER,
  CHAT_MESSAGE_TYPE,
  CONVERSATION_TYPE,
  type IChatConversationFilter,
} from "@/config/entities/chat.config"
import { useDeleteConversation, useUpdateChatSettings } from "@/hooks/chat/use-chat"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IConversationSummaryDto } from "@/types/chat.types"

import { useCallback, useMemo, useState } from "react"

import { formatDistanceToNow } from "date-fns"
import { enUS, vi } from "date-fns/locale"

/**
 * Hook to manage conversation filtering, search query matching, preview formatting,
 * and per-member conversation actions (pin, mute, restrict, delete).
 *
 * @param conversations - List of conversation summaries belonging to the signed-in user.
 * @returns Filter state, search query, filtered and decorated conversations, and action handlers.
 * @example
 * ```tsx
 * const { filteredConversations, searchTerm, setSearchTerm, filterType, setFilterType } =
 *   useConversationList(conversations)
 * ```
 */
export function useConversationList(conversations: IConversationSummaryDto[]) {
  const { t, locale } = useLocale()
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<IChatConversationFilter>(
    CHAT_CONVERSATION_FILTER.ALL,
  )
  const updateSettingsMutation = useUpdateChatSettings()
  const deleteConversationMutation = useDeleteConversation()
  const confirm = useConfirm()
  const dateFnsLocale = locale === SUPPORTED_LOCALES.EN ? enUS : vi

  /**
   * Filter and decorate conversations according to active filter and search text.
   */
  const filteredConversations = useMemo(() => {
    const previewLabels: ILastMessagePreviewLabels = {
      startConversation: t("chat:preview.startConversation"),
      recalled: t("chat:preview.recalled"),
      sentImage: t("chat:preview.sentImage"),
      sentFile: t("chat:preview.sentFile"),
    }

    return conversations
      .filter((conversation) => {
        const matchesSearch = conversation.title
          .toLocaleLowerCase()
          .includes(searchTerm.trim().toLocaleLowerCase())
        if (filterType === CHAT_CONVERSATION_FILTER.ALL) return matchesSearch
        return matchesSearch && conversation.type === filterType
      })
      .map((conversation) => ({
        ...conversation,
        timeAgo: conversation.lastMessage?.createdAt
          ? formatDistanceToNow(new Date(conversation.lastMessage.createdAt), {
              addSuffix: true,
              locale: dateFnsLocale,
            })
          : "",
        lastMessagePreview: getLastMessagePreview(conversation, previewLabels),
      }))
  }, [conversations, dateFnsLocale, filterType, searchTerm, t])

  /**
   * Toggle pinned status for the specified conversation.
   *
   * @param conversation - Target conversation to toggle pin state.
   */
  const togglePin = useCallback(
    (conversation: IConversationSummaryDto) => {
      updateSettingsMutation.mutate({
        conversationId: conversation.id,
        settings: { isPinned: !conversation.isPinned },
      })
    },
    [updateSettingsMutation],
  )

  /**
   * Toggle notification mute status for the specified conversation.
   *
   * @param conversation - Target conversation to toggle mute state.
   */
  const toggleMute = useCallback(
    (conversation: IConversationSummaryDto) => {
      updateSettingsMutation.mutate({
        conversationId: conversation.id,
        settings: { isMuted: !conversation.isMuted },
      })
    },
    [updateSettingsMutation],
  )

  /**
   * Toggle restricted access mode for the specified conversation.
   *
   * @param conversation - Target conversation to toggle restriction state.
   */
  const toggleRestricted = useCallback(
    (conversation: IConversationSummaryDto) => {
      updateSettingsMutation.mutate({
        conversationId: conversation.id,
        settings: { isRestricted: !conversation.isRestricted },
      })
    },
    [updateSettingsMutation],
  )

  /**
   * Prompt confirmation and soft delete (hide) the conversation for the current user.
   *
   * @param conversation - Target conversation to hide/delete from view.
   */
  const deleteConversation = useCallback(
    async (conversation: IConversationSummaryDto) => {
      const confirmed = await confirm({
        title: t("chat:confirm.deleteConversationTitle"),
        description: t("chat:confirm.deleteConversationDescription", {
          title: conversation.title,
        }),
        confirmText: t("chat:confirm.deleteConfirm"),
        cancelText: t("chat:confirm.cancel"),
        variant: "destructive",
      })
      if (confirmed) deleteConversationMutation.mutate(conversation.id)
    },
    [confirm, deleteConversationMutation, t],
  )

  return {
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    filteredConversations,
    togglePin,
    toggleMute,
    toggleRestricted,
    deleteConversation,
    isDirectFilter: filterType === CONVERSATION_TYPE.DIRECT,
  }
}

interface ILastMessagePreviewLabels {
  startConversation: string
  recalled: string
  sentImage: string
  sentFile: string
}

/**
 * Builds a readable conversation preview text from its latest message or default state.
 *
 * @param conversation - The conversation summary holding the latest message metadata.
 * @param labels - Localized fallback labels for empty, recalled, or media messages.
 * @returns Formatted human-readable message preview string.
 */
function getLastMessagePreview(
  conversation: IConversationSummaryDto,
  labels: ILastMessagePreviewLabels,
): string {
  const lastMessage = conversation.lastMessage
  if (!lastMessage) return labels.startConversation
  if (lastMessage.isRecalled) return labels.recalled
  if (lastMessage.type === CHAT_MESSAGE_TYPE.IMAGE) return labels.sentImage
  if (lastMessage.type === CHAT_MESSAGE_TYPE.FILE) return labels.sentFile
  return lastMessage.content.replace(/[@#!]\[(.+?)\]\((?:emp|proj|task):[^)]+\)/g, "$1")
}
