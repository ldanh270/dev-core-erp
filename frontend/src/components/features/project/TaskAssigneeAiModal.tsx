import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useTaskAssigneeAiModal } from "@/hooks/project/use-task-assignee-ai-modal"

import { AlertTriangle, Brain, Sparkles } from "lucide-react"

import { TaskAssigneeAiCard } from "./TaskAssigneeAiCard"
import { TaskAssigneeAiLoading } from "./TaskAssigneeAiLoading"

/** Props for the AI assignee recommender modal. */
export interface ITaskAssigneeAiModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  taskId: string
  onAssign: (employeeId: string) => void
}

/**
 * Renders the AI assignee recommendation dialog. UI only; fetching and selection logic live in `useTaskAssigneeAiModal`.
 *
 * @param props - Dialog open state, task ID, and assignment callback.
 */
export function TaskAssigneeAiModal({
  isOpen,
  onOpenChange,
  taskId,
  onAssign,
}: ITaskAssigneeAiModalProps) {
  const { loading, suggestions, handleSelectSuggestion } = useTaskAssigneeAiModal({
    isOpen,
    taskId,
    onAssign,
    onOpenChange,
  })

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-3xl border-border bg-popover p-6 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-primary/10 text-primary animate-pulse">
              <Brain className="h-5 w-5" />
            </div>
            <DialogTitle className="text-xl font-bold flex items-center gap-1.5">
              Gợi ý Phân công Công việc bằng AI
              <Sparkles className="h-4 w-4 text-amber-500 fill-amber-500 animate-bounce" />
            </DialogTitle>
          </div>
          <DialogDescription>
            AI tự động đánh giá chéo kỹ năng lịch sử, khối lượng công việc hiện tại và lịch trình
            nghỉ phép của thành viên trong dự án để đưa ra gợi ý tối ưu nhất.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1 space-y-4 my-2">
          {loading ? (
            <TaskAssigneeAiLoading />
          ) : suggestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="h-10 w-10 text-amber-500 mb-2" />
              <p className="font-semibold text-foreground">Không tìm thấy thành viên phù hợp</p>
              <p className="text-sm text-muted-foreground max-w-sm mt-1">
                Dự án này hiện chưa có thành viên nào hoạt động hoặc cấu hình phân quyền bị thiếu.
              </p>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              {suggestions.map((suggestion, index) => (
                <TaskAssigneeAiCard
                  key={suggestion.employeeId}
                  suggestion={suggestion}
                  isFirst={index === 0}
                  onSelect={() => handleSelectSuggestion(suggestion.employeeId)}
                />
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
