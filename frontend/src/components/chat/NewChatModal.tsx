import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { CHAT_BUTTON_SIZE, CONVERSATION_TYPE } from "@/config/entities/chat.config"
import { useNewChatModal } from "@/hooks/chat/use-new-chat-modal"
import { useLocale } from "@/hooks/use-locale"

import React from "react"

import { Search } from "lucide-react"

import { NewChatGroupFields } from "./NewChatGroupFields"
import { NewChatMemberList } from "./NewChatMemberList"
import { NewChatTabs } from "./NewChatTabs"

/**
 * Props for the NewChatModal component.
 */
export interface INewChatModalProps {
  /** Controls open visibility state of the modal dialog. */
  isOpen: boolean
  /** Callback fired to close the modal. */
  onClose: () => void
  /** Mutation handler initiating a direct 1-on-1 conversation with a partner. */
  onCreateDirect: (partnerId: string) => Promise<void>
  /** Mutation handler initiating a group conversation with title and participants. */
  onCreateGroup: (data: { title: string; participantIds: string[] }) => Promise<void>
}

/**
 * Modal dialog for discovering colleagues and initiating new 1-on-1 or group chats.
 */
export const NewChatModal = React.memo(function NewChatModal({
  isOpen,
  onClose,
  onCreateDirect,
  onCreateGroup,
}: INewChatModalProps) {
  const { t } = useLocale()
  const {
    tab,
    setTab,
    searchQuery,
    setSearchQuery,
    employees,
    isLoading,
    groupTitle,
    setGroupTitle,
    selectedMembers,
    toggleMember,
    handleEmployeeClick,
    handleDialogOpenChange,
    createGroupFromClick,
    canCreateGroup,
  } = useNewChatModal({ isOpen, onClose, onCreateDirect, onCreateGroup })

  return !isOpen ? null : (
    <Dialog open={isOpen} onOpenChange={handleDialogOpenChange}>
      <DialogContent showCloseButton className="max-h-[85vh] max-w-md gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border p-4">
          <DialogTitle>{t("chat:newChat.modalTitle")}</DialogTitle>
        </DialogHeader>

        <NewChatTabs tab={tab} onTabChange={setTab} />

        {tab === CONVERSATION_TYPE.GROUP && (
          <NewChatGroupFields
            groupTitle={groupTitle}
            selectedMembers={selectedMembers}
            onGroupTitleChange={setGroupTitle}
            onRemoveMember={toggleMember}
          />
        )}

        <div className="border-b border-border p-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
              }}
              placeholder={t("chat:newChat.searchPlaceholder")}
              className="rounded-full border-border bg-muted/60 pl-9 text-xs"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-border/40 p-1">
          <NewChatMemberList
            employees={employees}
            selectedMembers={selectedMembers}
            isLoading={isLoading}
            isGroup={tab === CONVERSATION_TYPE.GROUP}
            onEmployeeClick={handleEmployeeClick}
          />
        </div>

        {tab === CONVERSATION_TYPE.GROUP && (
          <div className="flex items-center justify-between border-t border-border bg-muted/20 p-3">
            <span className="text-xs text-muted-foreground">
              {selectedMembers.length === 1
                ? t("chat:newChat.selectedCountOne", { count: selectedMembers.length })
                : t("chat:newChat.selectedCount", { count: selectedMembers.length })}
            </span>
            <Button
              type="button"
              size={CHAT_BUTTON_SIZE.SM}
              onClick={createGroupFromClick}
              disabled={!canCreateGroup}
            >
              {t("chat:newChat.createGroupButton")}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
})
