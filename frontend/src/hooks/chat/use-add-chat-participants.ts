import { i18n } from "@/i18n"
import { chatApi } from "@/lib/chat-api"
import { toast } from "@/lib/toast"
import type { IAddChatParticipantsDto, IConversationSummaryDto } from "@/types/chat.types"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { getChatApiErrorMessage } from "./chat-api-error"
import { CHAT_QUERY_KEYS } from "./chat-query-keys"

/**
 * Adds participants and replaces the cached conversation summary with the server response.
 */
export function useAddChatParticipants() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      conversationId,
      ...dto
    }: { conversationId: string } & IAddChatParticipantsDto) =>
      chatApi.addParticipants(conversationId, dto),
    onSuccess: (updatedConversation) => {
      queryClient.setQueryData<IConversationSummaryDto[]>(CHAT_QUERY_KEYS.CONVERSATIONS, (old) =>
        old?.map((conversation) =>
          conversation.id === updatedConversation.id ? updatedConversation : conversation,
        ),
      )
      toast.success(i18n.t("chat:toasts.addParticipantsSuccess"))
    },
    onError: (error: unknown) => {
      toast.error(getChatApiErrorMessage(error, i18n.t("chat:toasts.addParticipantsError")))
    },
  })
}
