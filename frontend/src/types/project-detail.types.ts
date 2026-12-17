import { i18n } from "@/i18n"
import type { ISpentTime } from "@/types/spent-time.types"
import type { ITask } from "@/types/task.types"

/**
 * Represents an audit activity event (task creation or spent time logged) in project stream.
 */
export interface IActivityItem {
  id: string
  type: "spent_time" | "task"
  user: string
  text: string
  date: Date
  comment?: string | null
  hours?: number
}

export const PROJECT_TABS = {
  OVERVIEW: "overview",
  ISSUES: "issues",
  KANBAN: "kanban",
  ACTIVITY: "activity",
  GANTT: "gantt",
  RULES: "rules",
} as const

export type ProjectTab = (typeof PROJECT_TABS)[keyof typeof PROJECT_TABS]

/**
 * Merges and sorts logged spent time records and created tasks into chronological activity feed.
 */
export function buildActivitiesList(
  spentTimes?: ISpentTime[],
  tasks?: ITask[],
  lng?: string,
): IActivityItem[] {
  const list: IActivityItem[] = []
  const localeOpts = lng ? { lng } : {}

  spentTimes?.forEach((st) => {
    list.push({
      id: st.id,
      type: "spent_time",
      user:
        st.employee?.fullName ||
        i18n.t("project:coreDashboard.activity.memberFallback", localeOpts),
      text: i18n.t("project:coreDashboard.activity.loggedHoursText", {
        ...localeOpts,
        hours: st.hours,
        activity: st.activity,
      }),
      date: new Date(st.createdAt),
      comment: st.comment,
      hours: st.hours,
    })
  })

  tasks?.forEach((t) => {
    list.push({
      id: `task-create-${t.id}`,
      type: "task",
      user:
        t.createdBy?.fullName ||
        i18n.t("project:coreDashboard.activity.memberFallback", localeOpts),
      text: i18n.t("project:coreDashboard.activity.createdTaskText", {
        ...localeOpts,
        tracker: t.tracker,
        title: t.title,
      }),
      date: new Date(t.createdAt),
    })
  })

  list.sort((a, b) => b.date.getTime() - a.date.getTime())
  return list
}
