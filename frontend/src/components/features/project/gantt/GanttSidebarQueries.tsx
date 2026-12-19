import { useConfirm } from "@/components/common"
import { QUICK_QUERY_TYPE } from "@/constants/gantt.constants"
import { useLocale } from "@/hooks/use-locale"
import type { ICustomQuery } from "@/lib/api/custom-query.api"

import { Trash2 } from "lucide-react"

interface IGanttSidebarQueriesProps {
  isSidebarExpanded: boolean
  setIsSidebarExpanded: (expanded: boolean) => void
  handleQuickQuery: (type: string) => void
  savedQueries: ICustomQuery[]
  applySavedQuery: (q: ICustomQuery) => void
  deleteQueryMutation: {
    mutate: (id: string) => void
  }
}

/** Sidebar navigation list of system and user-defined Gantt queries. */
export function GanttSidebarQueries({
  isSidebarExpanded,
  setIsSidebarExpanded,
  handleQuickQuery,
  savedQueries,
  applySavedQuery,
  deleteQueryMutation,
}: IGanttSidebarQueriesProps) {
  const { t } = useLocale()
  const confirm = useConfirm()

  return !isSidebarExpanded ? (
    <button
      onClick={() => {
        setIsSidebarExpanded(true)
      }}
      className="p-2.5 border border-border/40 bg-background rounded-full shadow-sm hover:bg-muted transition-colors shrink-0 font-bold text-xs flex items-center justify-center hover:scale-102 cursor-pointer"
      title={t("project:ganttIssues.gantt.sidebar.expandTitle")}
    >
      «
    </button>
  ) : (
    <div className="w-56 shrink-0 bg-background p-4 rounded-xl border border-border/40 shadow-sm space-y-4 relative transition-all duration-200">
      <button
        onClick={() => {
          setIsSidebarExpanded(false)
        }}
        className="absolute top-3 right-3 text-muted-foreground hover:text-foreground text-xs font-bold cursor-pointer"
        title={t("project:ganttIssues.gantt.sidebar.collapseTitle")}
      >
        »
      </button>

      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border/10 pb-2">
        {t("project:ganttIssues.gantt.sidebar.title")}
      </h4>

      <ul className="space-y-2 text-xs">
        <li>
          <button
            onClick={() => {
              handleQuickQuery(QUICK_QUERY_TYPE.ASSIGNED_TO_ME)
            }}
            className="text-primary hover:underline text-left font-medium block w-full cursor-pointer"
          >
            {t("project:ganttIssues.gantt.sidebar.assignedToMe")}
          </button>
        </li>
        <li>
          <button
            onClick={() => {
              handleQuickQuery(QUICK_QUERY_TYPE.REPORTED_ISSUES)
            }}
            className="text-primary hover:underline text-left font-medium block w-full cursor-pointer"
          >
            {t("project:ganttIssues.gantt.sidebar.reportedIssues")}
          </button>
        </li>
        <li>
          <button
            onClick={() => {
              handleQuickQuery(QUICK_QUERY_TYPE.UPDATED_ISSUES)
            }}
            className="text-primary hover:underline text-left font-medium block w-full cursor-pointer"
          >
            {t("project:ganttIssues.gantt.sidebar.updatedIssues")}
          </button>
        </li>
        <li>
          <button
            onClick={() => {
              handleQuickQuery(QUICK_QUERY_TYPE.WATCHED_ISSUES)
            }}
            className="text-destructive hover:underline text-left font-medium block w-full cursor-pointer"
          >
            {t("project:ganttIssues.gantt.sidebar.watchedIssues")}
          </button>
        </li>

        {savedQueries.length > 0 && (
          <>
            <li className="border-t border-border/10 my-2 pt-2 text-[10px] uppercase tracking-wider text-muted-foreground font-bold select-none">
              {t("project:ganttIssues.gantt.sidebar.savedQueries")}
            </li>
            {savedQueries.map((q: ICustomQuery) => (
              <li key={q.id} className="flex items-center justify-between group">
                <button
                  onClick={() => {
                    applySavedQuery(q)
                  }}
                  className="text-primary hover:underline text-left font-medium block truncate max-w-37.5 cursor-pointer"
                  title={q.name}
                >
                  {q.name}
                </button>
                <button
                  onClick={async (e) => {
                    e.stopPropagation()
                    const confirmed = await confirm({
                      title: t("project:ganttIssues.gantt.sidebar.deleteConfirmTitle"),
                      description: t("project:ganttIssues.gantt.sidebar.deleteConfirmDescription", {
                        name: q.name,
                      }),
                      confirmText: t("project:ganttIssues.common.delete"),
                      variant: "destructive",
                    })
                    if (confirmed) {
                      deleteQueryMutation.mutate(q.id)
                    }
                  }}
                  className="text-muted-foreground hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-muted shrink-0 cursor-pointer"
                  title={t("project:ganttIssues.gantt.sidebar.deleteQueryTitle")}
                >
                  <Trash2 className="size-3" />
                </button>
              </li>
            ))}
          </>
        )}
      </ul>
    </div>
  )
}
