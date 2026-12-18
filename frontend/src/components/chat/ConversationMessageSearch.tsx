import { Input } from "@/components/ui/input"
import { CHAT_CONFIG } from "@/config/entities/chat.config"
import { useConversationMessageSearch } from "@/hooks/chat/use-conversation-message-search"
import { useLocale } from "@/hooks/use-locale"

import React from "react"

import { format } from "date-fns"
import { Search } from "lucide-react"

/**
 * Props for the ConversationMessageSearch component.
 */
export interface IConversationMessageSearchProps {
  /** Unique identifier of the conversation to search messages within. */
  conversationId: string
}

/**
 * Renders debounced search controls and previews for messages in an active conversation.
 */
export const ConversationMessageSearch = React.memo(function ConversationMessageSearch({
  conversationId,
}: IConversationMessageSearchProps) {
  const { t } = useLocale()
  const { messageQuery, setMessageQuery, debouncedMessageQuery, isFetching, isError, messages } =
    useConversationMessageSearch(conversationId)
  const hasValidQuery = debouncedMessageQuery.length >= CHAT_CONFIG.MIN_SEARCH_QUERY_LENGTH

  return (
    <div className="space-y-2 border-b border-border p-3">
      <label className="text-xs font-semibold text-foreground" htmlFor="chat-message-search">
        {t("chat:messageSearch.label")}
      </label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4  -translate-y-1/2 text-muted-foreground" />
        <Input
          id="chat-message-search"
          value={messageQuery}
          onChange={(event) => {
            setMessageQuery(event.target.value)
          }}
          placeholder={t("chat:messageSearch.placeholder")}
          className="rounded-full border-border bg-muted/50 py-2 pl-9 pr-3 text-xs"
        />
      </div>

      {messageQuery.trim().length > 0 &&
        messageQuery.trim().length < CHAT_CONFIG.MIN_SEARCH_QUERY_LENGTH && (
          <p className="text-xs text-muted-foreground">
            {t("chat:messageSearch.minCharsHint", { count: CHAT_CONFIG.MIN_SEARCH_QUERY_LENGTH })}
          </p>
        )}
      {hasValidQuery && (
        <div className="max-h-48 space-y-1 overflow-y-auto">
          {isFetching ? (
            <p className="p-2 text-xs text-muted-foreground">{t("chat:messageSearch.searching")}</p>
          ) : isError ? (
            <p className="p-2 text-xs text-destructive">{t("chat:messageSearch.error")}</p>
          ) : messages.length ? (
            messages.map((message) => (
              <div key={message.id} className="rounded-lg p-2 hover:bg-muted/70">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-foreground">
                    {message.senderName}
                  </span>
                  <time className="shrink-0 text-[10px] text-muted-foreground">
                    {format(new Date(message.createdAt), "dd/MM/yyyy HH:mm")}
                  </time>
                </div>
                <p className="wrap-break-word text-xs text-muted-foreground">{message.preview}</p>
              </div>
            ))
          ) : (
            <p className="p-2 text-xs text-muted-foreground">{t("chat:messageSearch.empty")}</p>
          )}
        </div>
      )}
    </div>
  )
})
