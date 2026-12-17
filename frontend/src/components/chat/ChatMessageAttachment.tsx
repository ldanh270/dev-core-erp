import { CHAT_MESSAGE_TYPE } from "@/config/entities/chat.config"
import { useLocale } from "@/hooks/use-locale"
import type { IChatMessageDto } from "@/types/chat.types"

import React from "react"

import { Download, FileText } from "lucide-react"

/**
 * Props for the ChatMessageAttachment component.
 */
export interface IChatMessageAttachmentProps {
  /** The chat message entity containing attachment details. */
  message: IChatMessageDto
  /** Indicates whether the message belongs to the current logged-in employee. */
  isMe: boolean
  /** Callback triggered when the user clicks an image attachment to view its full preview. */
  onPreviewImage: () => void
}

/**
 * Renders attachment preview (image or downloadable file) for a chat message.
 */
export const ChatMessageAttachment = React.memo(function ChatMessageAttachment({
  message,
  isMe,
  onPreviewImage,
}: IChatMessageAttachmentProps) {
  const { t } = useLocale()

  return !message.fileUrl ? null : message.type === CHAT_MESSAGE_TYPE.IMAGE ? (
    <div className="mb-1.5 overflow-hidden rounded-lg">
      <img
        src={message.fileUrl}
        alt={message.fileName || t("chat:attachment.imageFallbackAlt")}
        onClick={onPreviewImage}
        className="max-h-60 max-w-full cursor-pointer rounded-lg object-cover transition-opacity hover:opacity-95"
      />
    </div>
  ) : message.type === CHAT_MESSAGE_TYPE.FILE ? (
    <a
      href={message.fileUrl}
      target="_blank"
      rel="noreferrer"
      className={`mb-1 flex items-center gap-2 rounded-lg p-2 transition-colors ${
        isMe
          ? "bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
          : "border border-border bg-background text-foreground hover:bg-background/80"
      }`}
    >
      <FileText className="h-4 w-4 shrink-0" />
      <span className="max-w-[180px] truncate font-medium">
        {message.fileName || t("chat:attachment.fileFallbackName")}
      </span>
      <Download className="h-3.5 w-3.5 shrink-0 opacity-70" />
    </a>
  ) : null
})
