import { i18n } from "@/i18n"
import { chatApi } from "@/lib/chat-api"
import { toast } from "@/lib/toast"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { getChatApiErrorMessage } from "./chat-api-error"
import { CHAT_QUERY_KEYS } from "./chat-query-keys"

/**
 * Hides the conversation for the current employee and refreshes the list.
 */
export function useDeleteConversation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (conversationId: string) => chatApi.deleteConversation(conversationId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CHAT_QUERY_KEYS.CONVERSATIONS })
      toast.success(i18n.t("chat:toasts.deleteConversationSuccess"))
    },
    onError: (error: unknown) => {
      toast.error(getChatApiErrorMessage(error, i18n.t("chat:toasts.deleteConversationError")))
    },
  })
}
