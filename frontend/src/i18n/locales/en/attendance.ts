import type { AttendanceDictionary } from "../vi/attendance"

/** English attendance & part-time availability validation messages matching `viAttendance` keys. */
export const enAttendance: AttendanceDictionary = {
  partTimeAvailability: {
    assignValidation: {
      incomplete: "Please enter both start and end times",
      endBeforeStart: "End time must be after start time",
      outsideFreeRange: "Assigned shift falls outside the employee's available slots",
      checkAssignments: "Please review the assigned shift time slots",
    },
    formValidation: {
      busyWithSlots: "A day marked busy all day cannot contain available time slots",
      emptyDaySlots: "Please add available time slots or mark the day as busy all day",
      slotTooShort: "Each available slot must be at least 30 minutes long",
      slotOverlap: "Time slots on the same day cannot overlap",
      maxSlots: "You can add at most 4 available time slots per day",
      checkForm: "Please review your availability schedule before submitting",
    },
  },
}
