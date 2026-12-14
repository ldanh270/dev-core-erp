import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useProjectTaskGenerator } from "@/hooks/project/use-project-task-generator"

import { AlertTriangle, Brain, Loader2, Plus, Sparkles } from "lucide-react"

import { ProjectTaskSuggestionCard } from "./ProjectTaskSuggestionCard"

/** Props for the AI project task generator modal. */
export interface IProjectTaskGeneratorModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
}

/**
 * Renders the AI task breakdown modal. UI only; generation and bulk-creation logic live in `useProjectTaskGenerator`.
 *
 * @param props - Dialog open state, visibility callback, and target project ID.
 */
export function ProjectTaskGeneratorModal({
  isOpen,
  onOpenChange,
  projectId,
}: IProjectTaskGeneratorModalProps) {
  const {
    loading,
    creating,
    suggestions,
    selectedCount,
    handleToggleCheck,
    handleFieldChange,
    handleCreateTasks,
  } = useProjectTaskGenerator({ isOpen, projectId, onOpenChange })

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl rounded-3xl border-border bg-popover p-6 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500 animate-pulse">
              <Sparkles className="h-5 w-5" />
            </div>
            <DialogTitle className="text-xl font-bold flex items-center gap-1.5">
              Phân rã Công việc Dự án bằng AI
              <Brain className="h-4 w-4 text-primary animate-bounce" />
            </DialogTitle>
          </div>
          <DialogDescription>
            AI tự động phân tích Tên, Mô tả dự án và Công nghệ sử dụng để phân rã thành danh sách
            task con kèm mô tả kỹ thuật chi tiết.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1 space-y-4 my-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <Loader2 className="h-10 w-10 text-purple-500 animate-spin" />
              <span className="text-sm font-semibold text-muted-foreground animate-pulse">
                AI đang nghiên cứu cấu trúc dự án và thiết kế các task con...
              </span>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="h-10 w-10 text-amber-500 mb-2" />
              <p className="font-semibold text-foreground">Không thể sinh gợi ý</p>
              <p className="text-sm text-muted-foreground max-w-sm mt-1">
                Vui lòng đảm bảo dự án của bạn đã được điền thông tin mô tả chi tiết và danh sách
                công nghệ.
              </p>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              {suggestions.map((suggestion) => (
                <ProjectTaskSuggestionCard
                  key={suggestion.index}
                  suggestion={suggestion}
                  onToggleCheck={handleToggleCheck}
                  onFieldChange={handleFieldChange}
                />
              ))}
            </div>
          )}
        </div>

        {!loading && suggestions.length > 0 && (
          <div className="border-t border-border/40 pt-4 flex items-center justify-between gap-4 mt-2">
            <span className="text-xs text-muted-foreground font-medium">
              Đã chọn{" "}
              <strong className="text-purple-600 dark:text-purple-400">{selectedCount}</strong> trên{" "}
              {suggestions.length} công việc được đề xuất.
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="rounded-full"
                disabled={creating}
              >
                Hủy
              </Button>
              <Button
                onClick={() => void handleCreateTasks()}
                disabled={creating}
                className="bg-purple-600 text-white hover:bg-purple-700 rounded-full px-5 flex items-center gap-1.5"
              >
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang khởi tạo...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Tạo công việc
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
