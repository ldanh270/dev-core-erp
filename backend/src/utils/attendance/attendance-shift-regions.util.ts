import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"
import type { IAttendanceShiftDTO } from "@/types/attendance.types.ts"
import { getShiftDateTimes } from "@/utils/attendance/attendance-shift.util.ts"
import {
  getAttendanceDateOnly,
  toAttendanceInstant,
} from "@/utils/attendance/attendance-time-zone.util.ts"

/** Shift assignment input used to construct non-overlapping punch regions. */
export interface IShiftRegionInput {
  employeeShiftId: string
  date: Date
  shift: IAttendanceShiftDTO
}

/** Concrete instant boundaries defining which raw punches belong to a shift. */
export interface IShiftRegion extends IShiftRegionInput {
  start: Date
  end: Date
  midpoint: Date
  /** Inclusive lower bound. */
  regionStart: Date
  /** Exclusive upper bound. */
  regionEnd: Date
}

function getLocalDayStart(instant: Date): Date {
  return toAttendanceInstant(getAttendanceDateOnly(instant), 0)
}

function getLocalDayEnd(instant: Date): Date {
  return toAttendanceInstant(
    getAttendanceDateOnly(instant),
    ATTENDANCE_TIME_RULES.MINUTES_PER_DAY,
  )
}

/** Returns true if any two shifts overlap in absolute time. */
export function hasOverlappingShifts(shifts: IShiftRegionInput[]): boolean {
  const sorted = shifts
    .map((item) => getShiftDateTimes(new Date(item.date), item.shift))
    .sort((a, b) => a.start.getTime() - b.start.getTime() || a.end.getTime() - b.end.getTime())

  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i].end.getTime() > sorted[i + 1].start.getTime()) {
      return true
    }
  }
  return false
}

/**
 * Builds contiguous punch regions using pure midpoints between consecutive shifts,
 * capped at local day boundaries so day-off punches never bleed into adjacent shifts.
 */
export function buildShiftRegions(inputs: IShiftRegionInput[]): IShiftRegion[] {
  if (inputs.length === 0) return []

  const items = inputs
    .map((input) => {
      const { start, end } = getShiftDateTimes(new Date(input.date), input.shift)
      const midpoint = new Date(Math.round((start.getTime() + end.getTime()) / 2))
      return {
        ...input,
        start,
        end,
        midpoint,
      }
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime() || a.end.getTime() - b.end.getTime())

  const regions: IShiftRegion[] = items.map((item) => ({
    ...item,
    regionStart: getLocalDayStart(item.start),
    regionEnd: getLocalDayEnd(item.end),
  }))

  for (let i = 0; i < regions.length - 1; i++) {
    const curr = regions[i]
    const next = regions[i + 1]
    const rawMid = Math.round((curr.end.getTime() + next.start.getTime()) / 2)
    const currDayEnd = getLocalDayEnd(curr.end).getTime()
    const nextDayStart = getLocalDayStart(next.start).getTime()

    const boundary = Math.min(rawMid, currDayEnd)
    curr.regionEnd = new Date(boundary)
    // Preserve day-off gaps (nextDayStart > currDayEnd) so punches on days off stay rejected.
    next.regionStart =
      nextDayStart > currDayEnd ? new Date(nextDayStart) : new Date(boundary)
  }

  return regions
}

/** Finds the shift region whose [regionStart, regionEnd) window contains the given instant. */
export function resolveRegionForInstant(
  instant: Date,
  regions: IShiftRegion[],
): IShiftRegion | null {
  const time = instant.getTime()
  return (
    regions.find(
      (region) => time >= region.regionStart.getTime() && time < region.regionEnd.getTime(),
    ) ?? null
  )
}
