import type { ProjectHooksDictionary } from "../../vi/project/hooks"

/** English dictionary for Project domain hooks (toasts, validation, dialogs, filters). */
export const enProjectHooks: ProjectHooksDictionary = {
  member: {
    selectEmployeeRequired: "Please select an employee",
    addSuccess: "Member added to project successfully",
    updateSuccess: "Member updated successfully",
    removeSuccess: "Member removed from project",
    removeFallbackName: "this member",
    removeConfirmTitle: "Remove member from project",
    removeConfirmDescription: "Are you sure you want to remove {{name}} from this project?",
  },
  projectForm: {
    nameRequired: "Please enter a project name",
    startAfterEnd: "Start date cannot be later than expected end date",
    updateSuccess: "Project updated successfully",
    trackerRequired: "Please select at least 1 tracker type.",
    selectProjectToView: "Please select a project to view details",
  },
  list: {
    allTab: "All",
    defaultTrackerFeature: "Feature (feature)",
    defaultTrackerBug: "Bug (bug)",
    defaultTrackerSupport: "Support (support)",
  },
  gantt: {
    autoAppliedQuery: "Auto-applied query: {{name}}",
    saveQuerySuccess: "Query saved successfully",
    deleteQuerySuccess: "Query deleted successfully",
    applyQuerySuccess: "Applied query: {{name}}",
    invalidQueryData: "Invalid query data",
    readQueryFailed: "Unable to read saved query data",
    updateTaskSuccess: "Task updated",
    childStartBeforeParent:
      "Subtask start date cannot be earlier than its parent task start date ({{date}})",
    childDueAfterParent:
      "Subtask due date cannot be later than its parent task due date ({{date}})",
    parentMustCoverChildStart:
      'Parent task date range must cover subtask "{{title}}" (starts {{date}})',
    parentMustCoverChildDue: 'Parent task date range must cover subtask "{{title}}" (due {{date}})',
    filtersApplied: "Filters and timeline applied",
    filtersReset: "Default filters restored",
    quickAssignedToMe: "Applied: Assigned to me",
    quickReported: "Applied: Reported by me",
    quickUpdated: "Applied: Recently updated",
    quickWatched: "Applied: Watched by me",
  },
  kanban: {
    taskMoved: "Task moved",
    backwardTransitionBlocked:
      "An in-progress task cannot be moved back to To Do under the workflow rules",
    columnsReordered: "Column order updated",
    columnCreated: "New status column created",
    columnUpdated: "Status updated",
    columnDeleted: "Status column deleted",
  },
  logTime: {
    hoursPositiveRequired: "Hours must be greater than 0",
    genericError: "An error occurred",
    hoursRequired: "Please enter hours worked",
  },
  taskForm: {
    estimateNonNegative: "Estimated time must be a non-negative number",
    createSuccess: "Task created successfully: {{title}}",
    createFailed: "Failed to create task",
    titleRequired: "Please enter a title",
    editTitleRequired: "Please enter a task title",
    updateSuccess: "Task updated successfully",
    startAfterDue: "Start date cannot be after due date",
    selectTaskToView: "Please select a task to view details",
    deleteConfirmTitle: "Delete Task",
    deleteConfirmDescription: "Are you sure you want to delete this task?",
  },
  capacityCopilot: {
    backtestTitle: "Backtest Week",
    currentTitle: "Current Week",
    forecastTitle: "Forecast Week",
    backtestDescription:
      "Viewing a past week to backtest historical data; not used for next week's deal commitment.",
    currentDescription: "Viewing the current week to monitor ongoing capacity risks.",
    forecastDescription:
      "Forecasting an upcoming week to help Admins/PMs align timelines with clients.",
  },
  positionRules: {
    memberFallback: "this member",
    removeConfirmTitle: "Remove member from role",
    removeConfirmDescription: "Are you sure you want to remove {{name}} from the {{role}} role?",
    removeSuccess: "Member removed from role",
    removeError: "Unable to remove member from role",
    selectMemberRequired: "Please select a member",
    invalidMember: "Invalid member",
    memberGenericFallback: "member",
    assignSuccess: "Moved {{name}} to role {{role}}",
    actionFailed: "Action failed",
    roleFieldsRequired: "Please fill in all role fields",
    cannotDeleteLeader: "Cannot delete the default Team Leader role",
    roleFallback: "this role",
    deleteRoleConfirmTitle: "Confirm Delete Role",
    deleteRoleConfirmDescription:
      'Are you sure you want to delete role "{{name}}"? Members in this role will be reassigned to Developer.',
    unknownRole: "Unknown",
    roleMissingTracker:
      'Role "{{name}}" has no tracker selected. Please select at least 1 tracker.',
    saveRulesSuccess: "Permission rules saved successfully",
    saveRulesFailed: "Failed to save configuration",
  },
  roles: {
    createSuccess: "Project role added",
    updateSuccess: "Project role updated",
    deleteSuccess: "Project role deleted",
  },
  trackers: {
    createSuccess: "Tracker added",
    updateSuccess: "Tracker updated",
    deleteSuccess: "Tracker deleted",
  },
  spentTime: {
    rejectPlaceholder: "Enter rejection reason...",
    rejectConfirm: "Reject",
  },
  ai: {
    generateFailed:
      "Unable to generate tasks automatically. Please check your API key or try again later.",
    selectAtLeastOneTask: "Please select at least 1 task to create.",
    createTasksSuccess: "Successfully created {{count}} new task(s) with AI!",
    createTasksError: "Error creating tasks. Some tasks may not have been saved.",
    assigneeSuggestionsFailed: "Unable to load AI suggestions. Please try again later.",
  },
  review: {
    statusUpdated: "Task status updated",
    rejectionReasonRequired: "Please enter a reason for requesting revisions",
  },
}
