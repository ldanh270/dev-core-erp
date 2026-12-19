import { i18n } from "@/i18n"
import { chatApi } from "@/lib/chat-api"
import { toast } from "@/lib/toast"
import type { IUpdateParticipantSettingsDto } from "@/types/chat.types"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { getChatApiErrorMessage } from "./chat-api-error"
import { CHAT_QUERY_KEYS } from "./chat-query-keys"

/**
 * Updates the current employee's conversation preferences and refreshes the conversation list.
 */
export function useUpdateChatSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      conversationId,
      settings,
    }: {
      conversationId: string
      settings: IUpdateParticipantSettingsDto
    }) => chatApi.updateSettings(conversationId, settings),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CHAT_QUERY_KEYS.CONVERSATIONS })
    },
    onError: (error: unknown) => {
      toast.error(getChatApiErrorMessage(error, i18n.t("chat:toasts.updateSettingsError")))
    },
  })
}
