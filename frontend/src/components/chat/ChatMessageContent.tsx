import { Button } from "@/components/ui/button"
import { CHAT_BUTTON_SIZE, CHAT_BUTTON_VARIANT, CHAT_CONFIG } from "@/config/entities/chat.config"
import { useLocale } from "@/hooks/use-locale"
import type { IChatMessageDto } from "@/types/chat.types"

import { Pin } from "lucide-react"

import { ChatMessageAttachment } from "./ChatMessageAttachment"
import { MentionMessageRenderer } from "./MentionMessageRenderer"

/**
 * Properties for rendering message content payloads (text, attachments, tombstones, and inline edit mode).
 */
interface IChatMessageContentProps {
  /** The message entity to render. */
  message: IChatMessageDto
  /** Whether the message was authored by the authenticated employee. */
  isMe: boolean
  /** Whether the message is currently in inline editing mode. */
  isEditing: boolean
  /** Current draft text entered inside the editing textarea. */
  editContent: string
  /** Callback fired as the editing textarea text changes. */
  onEditContentChange: (content: string) => void
  /** Callback to cancel editing and discard unsaved draft changes. */
  onCancelEdit: () => void
  /** Callback to submit and save the edited message text. */
  onSaveEdit: () => void
  /** Callback to open full-screen preview for an attached image. */
  onPreviewImage: () => void
}

/**
 * Renders the body content of a chat message bubble, including inline editor,
 * recalled tombstone notices, pinned indicators, media attachments, and interactive mentions.
 *
 * @param props - Properties conforming to {@link IChatMessageContentProps}.
 * @returns Rendered message bubble container.
 */
export function ChatMessageContent({
  message,
  isMe,
  isEditing,
  editContent,
  onEditContentChange,
  onCancelEdit,
  onSaveEdit,
  onPreviewImage,
}: IChatMessageContentProps) {
  const { t } = useLocale()

  return (
    <div
      className={`rounded-2xl px-3.5 py-2 text-xs shadow-xs leading-relaxed ${
        isMe
          ? "bg-primary text-primary-foreground rounded-br-xs"
          : "bg-muted text-foreground rounded-bl-xs border border-border/50"
      }`}
    >
      {isEditing ? (
        <div className="min-w-52 space-y-2">
          <textarea
            autoFocus
            value={editContent}
            onChange={(event) => {
              onEditContentChange(event.target.value)
            }}
            maxLength={CHAT_CONFIG.MAX_MESSAGE_LENGTH}
            aria-label={t("chat:messageContent.editAriaLabel")}
            className="w-full min-h-20 resize-y rounded-md border border-border bg-background p-2 text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant={CHAT_BUTTON_VARIANT.GHOST}
              size={CHAT_BUTTON_SIZE.XS}
              onClick={onCancelEdit}
            >
              {t("chat:messageContent.cancelEdit")}
            </Button>
            <Button
              type="button"
              variant={CHAT_BUTTON_VARIANT.GHOST}
              size={CHAT_BUTTON_SIZE.XS}
              onClick={onSaveEdit}
              className="bg-background/20 text-[11px] hover:bg-background/30"
            >
              {t("chat:messageContent.saveEdit")}
            </Button>
          </div>
        </div>
      ) : message.isRecalled ? (
        <span className="italic opacity-75">{t("chat:messageContent.recalled")}</span>
      ) : (
        <>
          {message.isPinned && (
            <div className="mb-1 flex items-center gap-1 text-[10px] opacity-80">
              <Pin className="h-3 w-3" />
              {t("chat:messageContent.pinned")}
            </div>
          )}
          <ChatMessageAttachment message={message} isMe={isMe} onPreviewImage={onPreviewImage} />
          {message.content && (
            <MentionMessageRenderer
              content={message.content}
              mentions={message.mentions}
              isOutgoing={isMe}
            />
          )}
        </>
      )}
    </div>
  )
}
