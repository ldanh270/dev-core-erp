import { Button } from "@/components/ui/button"
import { CHAT_BUTTON_SIZE, CHAT_BUTTON_VARIANT } from "@/config/entities/chat.config"
import { useLocale } from "@/hooks/use-locale"
import type { IConversationSummaryDto } from "@/types/chat.types"

import React from "react"

import { Users, X } from "lucide-react"

import { ConversationMemberManager } from "./ConversationMemberManager"
import { ConversationMessageSearch } from "./ConversationMessageSearch"

/**
 * Props for the ConversationDetailsPanel component.
 */
export interface IConversationDetailsPanelProps {
  /** Conversation whose metadata and membership are displayed. */
  conversation: IConversationSummaryDto
  /** Callback closing the details panel. */
  onClose: () => void
}

/**
 * Displays conversation metadata, message search, and participant management in a sidebar panel.
 */
export const ConversationDetailsPanel = React.memo(function ConversationDetailsPanel({
  conversation,
  onClose,
}: IConversationDetailsPanelProps) {
  const { t } = useLocale()

  return (
    <aside className="absolute inset-y-0 right-0 z-20 flex w-full max-w-sm flex-col border-l border-border bg-card shadow-xl">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h3 className="font-semibold text-sm text-foreground">{t("chat:details.title")}</h3>
        <Button
          type="button"
          variant={CHAT_BUTTON_VARIANT.GHOST}
          size={CHAT_BUTTON_SIZE.ICON_SM}
          onClick={onClose}
          aria-label={t("chat:details.closeAriaLabel")}
          className="text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-3 border-b border-border p-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Users className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{conversation.title}</p>
          <p className="text-xs text-muted-foreground">
            {conversation.participants.length === 1
              ? t("chat:details.memberCountOne", { count: conversation.participants.length })
              : t("chat:details.memberCount", { count: conversation.participants.length })}
          </p>
        </div>
      </div>

      <ConversationMessageSearch conversationId={conversation.id} />
      <ConversationMemberManager conversation={conversation} />
    </aside>
  )
})
