import { Button } from "@/components/ui/button"

import { AlertCircle } from "lucide-react"

/** Props for `KanbanErrorState`. */
export interface IKanbanErrorStateProps {
  onRetry: () => void
}

/** Presenter displayed when loading Kanban stages or application cards fails. */
export function KanbanErrorState({ onRetry }: IKanbanErrorStateProps) {
  return (
    <div className="container space-y-3 p-8" role="alert">
      <div className="flex items-center gap-2 text-destructive">
        <AlertCircle className="size-5" />
        <p className="font-semibold">Không tải được bảng Kanban.</p>
      </div>
      <p className="text-sm text-muted-foreground">Kiểm tra kết nối rồi thử lại.</p>
      <Button variant="outline" className="rounded-full" onClick={onRetry}>
        Thử lại
      </Button>
    </div>
  )
}
