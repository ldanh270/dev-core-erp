import { EmptyState } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

import { FolderKanban } from "lucide-react"

/** Presenter displayed when neither a requisition ID nor job posting ID is targeted. */
export function KanbanEmptySelectionState() {
  const { t } = useLocale()

  return (
    <EmptyState
      icon={FolderKanban}
      title={t("recruitment:candidatesKanban.kanban.emptySelection.title")}
      description={t("recruitment:candidatesKanban.kanban.emptySelection.description")}
      className="py-16"
    />
  )
}
