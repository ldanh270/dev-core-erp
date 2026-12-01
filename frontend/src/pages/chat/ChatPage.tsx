import { ChatWindow } from "@/components/chat/ChatWindow"
import { ConversationList } from "@/components/chat/ConversationList"
import { NewChatModal } from "@/components/chat/NewChatModal"
import { PageContainer } from "@/components/common"
import { useChatPageManagement } from "@/hooks/chat/use-chat-page-management"

import React from "react"

/**
 * Main chat page coordinating the conversation list, active message window, and creation dialog.
 * Fully decoupled: acts as a pure presentation orchestrator delegating state and mutations to useChatPageManagement.
 */
const ChatPage: React.FC = () => {
  const {
    conversationId,
    isNewChatModalOpen,
    conversations,
    isLoadingConversations,
    activeConversation,
    messages,
    isLoadingMessages,
    onlineEmployeeIds,
    typingEmployeeIds,
    readAtByEmployeeId,
    deliveredMessageIds,
    sendTyping,
    hasPreviousPage,
    isFetchingPreviousPage,
    fetchPreviousPage,
    editMessage,
    recallMessage,
    setMessagePinned,
    forwardMessage,
    handleSelectConversation,
    handleOpenNewChatModal,
    handleCloseNewChatModal,
    handleCreateDirect,
    handleCreateGroup,
    handleSendMessage,
  } = useChatPageManagement()

  return (
    <PageContainer variant="table" className="p-4">
      <div className="flex h-full w-full rounded-xl border border-border overflow-hidden bg-card shadow-sm">
        {/* Sidebar - Conversation List */}
        <div className="w-80 shrink-0 h-full">
          <ConversationList
            conversations={conversations}
            activeConversationId={conversationId}
            onSelectConversation={handleSelectConversation}
            onOpenNewChatModal={handleOpenNewChatModal}
            isLoading={isLoadingConversations}
          />
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 h-full min-w-0">
          <ChatWindow
            conversation={activeConversation}
            messages={messages}
            conversations={conversations}
            onSendMessage={handleSendMessage}
            onEditMessage={editMessage}
            onRecallMessage={recallMessage}
            onSetMessagePinned={setMessagePinned}
            onForwardMessage={forwardMessage}
            onlineEmployeeIds={onlineEmployeeIds}
            typingEmployeeIds={typingEmployeeIds}
            readAtByEmployeeId={readAtByEmployeeId}
            deliveredMessageIds={deliveredMessageIds}
            onTypingChange={sendTyping}
            onLoadPreviousPage={fetchPreviousPage}
            hasPreviousPage={hasPreviousPage}
            isLoadingPreviousPage={isFetchingPreviousPage}
            isLoading={isLoadingMessages}
          />
        </div>

        {/* New Chat Modal */}
        <NewChatModal
          isOpen={isNewChatModalOpen}
          onClose={handleCloseNewChatModal}
          onCreateDirect={handleCreateDirect}
          onCreateGroup={handleCreateGroup}
        />
      </div>
    </PageContainer>
  )
}

export default ChatPage
