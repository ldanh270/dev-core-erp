import type { AttendancePartTimeDictionary } from "../../vi/attendance/part-time"

/** English part-time availability and shift assignment UI strings matching `viAttendancePartTime`. */
export const enAttendancePartTime: AttendancePartTimeDictionary = {
  page: {
    title: "Part-Time Shift Assignment",
    description:
      "Assign shifts by hour and minute within available slots submitted by part-time employees.",
  },
  status: {
    draft: "Draft",
    submitted: "Submitted",
    approved: "Approved",
    rejected: "Rejected",
  },
  actions: {
    submit: "Submit availability",
    update: "Update availability",
    submitSuccess: "Weekly availability submitted",
    updateSuccess: "Availability updated",
  },
  assign: {
    workDay: "Work",
    offDay: "Off",
    offDayHint: "No shift assigned this day",
    freeRangeHint: "Shift hours must fall within available slots",
    allBusyWeek: "Employee is busy all week — cannot assign shifts",
    clearWeekSuccess: "Cleared this week's shifts",
    suggest: "Suggest shifts",
    suggestSuccess: "Generated shift suggestions for this week",
    suggestEmpty: "No availability found for suggestions",
    applySuggestion: "Apply suggestion",
    applySuggestionSuccess: "Suggestion applied — review and confirm shifts",
    scoreLabel: "Confidence score",
  },
  weekNav: {
    previousWeek: "Previous week",
    nextWeek: "Next week",
    nextUpcomingWeek: "Next week",
  },
  daySummary: {
    busyAllDay: "Busy all day",
    notDeclared: "Not declared",
  },
  dayColumn: {
    available: "Available",
    busy: "Busy",
  },
  slot: {
    label: "Slot {{index}}",
    from: "From:",
    to: "To:",
    addSlot: "Add time slot",
    addedCount: "Added: {{count}}/{{max}} slots",
    removeAriaLabel: "Remove time slot",
    offDayAriaLabel: "Mark day as off",
    adjustWithinFreeRange: "Adjust hours within available slots",
  },
  assignHeader: {
    availablePrefix: "Available: {{summary}}",
  },
  assignPanel: {
    noteLabel: "Note:",
    allBusyWeekDescription:
      "The employee marked the entire week as busy — no days available for shift assignment.",
    footerHint:
      "Choose Work or Off for each day. Assigned hours must fall within the employee's submitted availability.",
    submitButton: "Assign shifts for this week",
    assignSuccess: "Assigned {{assigned}} shifts, skipped {{skipped}} days",
    assignError: "Unable to assign shifts",
  },
  card: {
    assignedBadge: "Shifts assigned",
    assignAriaLabel: "Assign shifts for {{name}}",
  },
  adminView: {
    toolbarTitle: "Assign shifts by availability",
    submittedCount: "{{count}} employees submitted availability this week",
    emptyTitle: "No availability submitted this week",
    emptyDescription:
      "No part-time employees have submitted availability for the selected week yet.",
  },
  employeeForm: {
    title: "Weekly Availability",
    description:
      "Declare your available or busy time slots so managers can schedule shifts flexibly.",
    scheduleTitle: "Weekly Schedule",
    submittedTitle: "Availability submitted",
    submittedDescription:
      "You can edit and update this multiple times before your manager assigns shifts.",
    rejectedTitle: "Availability rejected",
    noteLabel: "Note for manager",
    notePlaceholder: "E.g. May arrive 15 minutes late on Wednesday due to an exam...",
    saveError: "Unable to save availability",
  },
  suggestionMatrix: {
    title: "Team suggestion matrix",
    description: "Uncheck employees you do not want to apply; open a card below to edit details.",
    confirmButton: "Confirm {{count}} employees",
    confirmSuccess: "Confirmed shifts for {{count}} employees",
    confirmError: "Unable to confirm suggestions",
    selectColumn: "Select",
    employeeColumn: "Employee",
    selectEmployeeAriaLabel: "Select {{name}}",
    gapBadge: "Short {{count}} · {{day}} {{shift}}",
  },
  fallback: {
    dayNumber: "Day {{day}}",
  },
}
