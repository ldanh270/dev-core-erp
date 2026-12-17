import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useProjectTaskGenerator } from "@/hooks/project/use-project-task-generator"
import { useLocale } from "@/hooks/use-locale"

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
  const { t } = useLocale()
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
              {t("project:tasksKanban.aiTaskGenerator.title")}
              <Brain className="h-4 w-4 text-primary animate-bounce" />
            </DialogTitle>
          </div>
          <DialogDescription>
            {t("project:tasksKanban.aiTaskGenerator.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1 space-y-4 my-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <Loader2 className="h-10 w-10 text-purple-500 animate-spin" />
              <span className="text-sm font-semibold text-muted-foreground animate-pulse">
                {t("project:tasksKanban.aiTaskGenerator.loading")}
              </span>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="h-10 w-10 text-amber-500 mb-2" />
              <p className="font-semibold text-foreground">
                {t("project:tasksKanban.aiTaskGenerator.emptyTitle")}
              </p>
              <p className="text-sm text-muted-foreground max-w-sm mt-1">
                {t("project:tasksKanban.aiTaskGenerator.emptyDescription")}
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
              {t("project:tasksKanban.aiTaskGenerator.selectedPrefix")}{" "}
              <strong className="text-purple-600 dark:text-purple-400">{selectedCount}</strong>{" "}
              {t("project:tasksKanban.aiTaskGenerator.selectedSuffix", {
                total: suggestions.length,
              })}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="rounded-full"
                disabled={creating}
              >
                {t("project:tasksKanban.common.cancel")}
              </Button>
              <Button
                onClick={() => void handleCreateTasks()}
                disabled={creating}
                className="bg-purple-600 text-white hover:bg-purple-700 rounded-full px-5 flex items-center gap-1.5"
              >
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("project:tasksKanban.aiTaskGenerator.creating")}
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    {t("project:tasksKanban.aiTaskGenerator.createTasks")}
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
