import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { AlertCircle } from "lucide-react"

/** Props for `KanbanErrorState`. */
export interface IKanbanErrorStateProps {
  onRetry: () => void
}

/** Presenter displayed when loading Kanban stages or application cards fails. */
export function KanbanErrorState({ onRetry }: IKanbanErrorStateProps) {
  const { t } = useLocale()

  return (
    <div className="container space-y-3 p-8" role="alert">
      <div className="flex items-center gap-2 text-destructive">
        <AlertCircle className="size-5" />
        <p className="font-semibold">{t("recruitment:candidatesKanban.kanban.errorState.title")}</p>
      </div>
      <p className="text-sm text-muted-foreground">
        {t("recruitment:candidatesKanban.kanban.errorState.description")}
      </p>
      <Button variant="outline" className="rounded-full" onClick={onRetry}>
        {t("recruitment:candidatesKanban.kanban.errorState.retry")}
      </Button>
    </div>
  )
}
