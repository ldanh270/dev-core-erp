/**
 * Unified part-time availability utility module combining week-window eligibility rules
 * with schedule form mapping, slot validation, and issue-collection helpers.
 */
export {
  getEarliestRequestableWeekStart,
  clampToEarliestRequestableWeek,
  isPartTimeAvailabilityEditable,
  isPartTimeAvailabilityAssignable,
} from "@/utils/attendance/part-time-availability-week.util"

export {
  buildScheduledSlotsFromAvailabilityDay,
  buildDefaultPartTimeAssignments,
  flattenPartTimeAssignments,
  formatAvailabilityRangesForAssign,
  getAvailabilityTimeEnvelope,
  validatePartTimeAssignmentSlot,
  buildOutsideFreeRangeAlert,
  collectPartTimeAssignmentIssues,
  collectEmployeeAvailabilityIssues,
  buildEmptyAvailabilityDays,
  mapAvailabilityToForm,
  formatAvailabilityDaySummary,
  shiftFitsAvailabilityDay,
  isOvernightShift,
  type IPartTimeAssignmentSlotForm,
  type IPartTimeAssignmentDayForm,
  type IPartTimeAssignmentForm,
} from "@/utils/attendance/part-time-availability-form.util"
