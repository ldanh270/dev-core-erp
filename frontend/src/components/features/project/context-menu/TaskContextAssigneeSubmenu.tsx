import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { ITask } from "@/types/task.types"

import { Eye, User } from "lucide-react"

import { TaskContextMenuSubmenu } from "./TaskContextMenuSubmenu"

interface IProjectMember {
  id: string
  employeeId: string
  employee?: { fullName: string; email: string }
}

interface ITaskContextAssigneeSubmenuProps {
  task: ITask
  projectMembers: IProjectMember[]
  flipLeft?: boolean
  flipUp?: boolean
  onUpdateTask: (data: Record<string, unknown>) => void
  onClose: () => void
}

/** Submenu for quick reassignment of task assignee via context menu. */
export function TaskContextAssigneeSubmenu({
  task,
  projectMembers,
  flipLeft,
  flipUp,
  onUpdateTask,
  onClose,
}: ITaskContextAssigneeSubmenuProps) {
  const { t } = useLocale()

  return (
    <>
      {/* Submenu: Assignee */}
      <TaskContextMenuSubmenu
        label={t("project:tasksKanban.contextMenu.assignee")}
        icon={<User size={13} className="shrink-0 text-muted-foreground" />}
        flipLeft={flipLeft}
        flipUp={flipUp}
        dropdownClassName="min-w-[160px] max-h-[200px] overflow-y-auto"
      >
        <button
          type="button"
          onClick={() => {
            onUpdateTask({ assigneeId: null })
            onClose()
          }}
          className="w-full text-left px-3 py-1.5 hover:bg-primary/10 hover:text-primary rounded-lg text-xs transition-colors font-medium text-foreground cursor-pointer flex items-center justify-between border-b border-border/40 pb-1"
        >
          <span>{t("project:tasksKanban.common.unassigned")}</span>
          {!task.assigneeId && <span className="text-[10px] font-bold text-primary">✓</span>}
        </button>
        {projectMembers.map((m) => (
          <button
            type="button"
            key={m.id}
            onClick={() => {
              onUpdateTask({ assigneeId: m.employeeId })
              onClose()
            }}
            className="w-full text-left px-3 py-1.5 hover:bg-primary/10 hover:text-primary rounded-lg text-xs transition-colors font-medium text-foreground cursor-pointer flex items-center justify-between"
          >
            <span className="truncate">
              {m.employee?.fullName || t("project:tasksKanban.common.unknown")}
            </span>
            {task.assigneeId === m.employeeId && (
              <span className="text-[10px] font-bold text-primary">✓</span>
            )}
          </button>
        ))}
      </TaskContextMenuSubmenu>

      {/* Submenu: Watchers */}
      <TaskContextMenuSubmenu
        label={t("project:tasksKanban.contextMenu.watchers")}
        icon={<Eye size={13} className="shrink-0 text-muted-foreground" />}
        flipLeft={flipLeft}
        flipUp={flipUp}
        dropdownClassName="min-w-[160px] max-h-[200px] overflow-y-auto"
      >
        {projectMembers.map((m) => (
          <button
            type="button"
            key={m.id}
            onClick={() => {
              if (m.employee?.fullName) {
                toast.success(
                  t("project:tasksKanban.contextMenu.watchingByToast", {
                    name: m.employee.fullName,
                  }),
                )
              }
            }}
            className="w-full text-left px-3 py-1.5 hover:bg-primary/10 hover:text-primary rounded-lg text-xs transition-colors font-medium text-foreground cursor-pointer truncate"
          >
            {m.employee?.fullName || t("project:tasksKanban.common.unknown")}
          </button>
        ))}
      </TaskContextMenuSubmenu>
    </>
  )
}
