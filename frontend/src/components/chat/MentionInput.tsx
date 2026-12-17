import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { CHAT_BUTTON_SIZE, CHAT_BUTTON_VARIANT } from "@/config/entities/chat.config"
import { useMentionInput } from "@/hooks/chat/use-mention-input"
import { useLocale } from "@/hooks/use-locale"
import type { ISendMessageDto } from "@/types/chat.types"

import React from "react"

import { Briefcase, CheckSquare, Paperclip, Send, User } from "lucide-react"

import { MentionAttachmentChip } from "./MentionAttachmentChip"
import { MentionAutocompleteList } from "./MentionAutocompleteList"

/**
 * Props for the MentionInput component.
 */
export interface IMentionInputProps {
  /** Callback fired when sending a message payload. */
  onSendMessage: (data: ISendMessageDto) => Promise<void>
  /** Callback fired when the typing state changes. */
  onTypingChange: (isTyping: boolean) => void
  /** Whether composer input is disabled. */
  disabled?: boolean
}

/**
 * Coordinates the composer hook with popup autocomplete, attachment chip, and message send actions.
 */
export const MentionInput = React.memo(function MentionInput({
  onSendMessage,
  onTypingChange,
  disabled,
}: IMentionInputProps) {
  const { t } = useLocale()
  const {
    text,
    isUploading,
    attachedFile,
    activeTrigger,
    mentionIndex,
    employees,
    projects,
    tasks,
    isLoadingMentions,
    textareaRef,
    fileInputRef,
    handleTextChange,
    handleKeyDown,
    handleSendFromInput,
    handleFileInputChange,
    handleRemoveAttachment,
    handleSelectEmployee,
    handleSelectProject,
    handleSelectTask,
    handleTriggerEmployeeMention,
    handleTriggerProjectMention,
    handleTriggerTaskMention,
  } = useMentionInput({ onSendMessage, onTypingChange, disabled })

  return (
    <div className="relative flex flex-col gap-2 border-t border-border bg-card p-3">
      {activeTrigger && (
        <MentionAutocompleteList
          activeTrigger={activeTrigger}
          mentionIndex={mentionIndex}
          employees={employees}
          projects={projects}
          tasks={tasks}
          isLoading={isLoadingMentions}
          onSelectEmployee={handleSelectEmployee}
          onSelectProject={handleSelectProject}
          onSelectTask={handleSelectTask}
        />
      )}

      {attachedFile && (
        <MentionAttachmentChip attachedFile={attachedFile} onRemove={handleRemoveAttachment} />
      )}

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="mr-1 text-[11px] font-medium">
          {t("chat:mentionInput.quickInsertLabel")}
        </span>
        <Button
          type="button"
          variant={CHAT_BUTTON_VARIANT.GHOST}
          size={CHAT_BUTTON_SIZE.XS}
          onClick={handleTriggerEmployeeMention}
          className="border border-primary/20 bg-primary/10 text-primary hover:bg-primary/20"
        >
          <User className="h-3 w-3" />
          {t("chat:mentionInput.triggerEmployee")}
        </Button>
        <Button
          type="button"
          variant={CHAT_BUTTON_VARIANT.GHOST}
          size={CHAT_BUTTON_SIZE.XS}
          onClick={handleTriggerProjectMention}
          className="border border-blue-500/20 bg-blue-500/10 text-blue-600 hover:bg-blue-500/20"
        >
          <Briefcase className="h-3 w-3" />
          {t("chat:mentionInput.triggerProject")}
        </Button>
        <Button
          type="button"
          variant={CHAT_BUTTON_VARIANT.GHOST}
          size={CHAT_BUTTON_SIZE.XS}
          onClick={handleTriggerTaskMention}
          className="border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
        >
          <CheckSquare className="h-3 w-3" />
          {t("chat:mentionInput.triggerTask")}
        </Button>
      </div>

      <div className="flex items-end gap-2 rounded-xl border border-border bg-muted/40 p-2 focus-within:border-primary/50">
        <Textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder={t("chat:mentionInput.placeholder")}
          rows={1}
          disabled={disabled || isUploading}
          className="min-h-9 max-h-32 flex-1 resize-none border-0 bg-transparent px-1 py-1 text-sm"
        />

        <div className="flex shrink-0 items-center gap-1 pb-0.5">
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileInputChange}
            className="hidden"
            disabled={disabled || isUploading}
          />
          <Button
            type="button"
            variant={CHAT_BUTTON_VARIANT.GHOST}
            size={CHAT_BUTTON_SIZE.ICON_SM}
            onClick={() => {
              fileInputRef.current?.click()
            }}
            disabled={disabled || isUploading}
            title={t("chat:mentionInput.attachTitle")}
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            size={CHAT_BUTTON_SIZE.ICON_SM}
            onClick={handleSendFromInput}
            disabled={(!text.trim() && !attachedFile) || Boolean(disabled) || isUploading}
            title={t("chat:mentionInput.sendTitle")}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
})
