import {
  ATTENDANCE_PUNCH_DIRECTION,
  ATTENDANCE_PUNCH_SOURCE,
  type IAttendancePunchDirection,
} from "@/configs/entities/attendance.config.ts"
import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"
import type { IAttendancePunchDTO } from "@/types/attendance.types.ts"
import {
  type IComputedAttendanceMetrics,
  classifyPunchDirectionByMidpoint,
  computeAttendanceMetrics,
} from "@/utils/attendance/attendance-metrics.util.ts"
import {
  type IShiftRegion,
  resolveRegionForInstant,
} from "@/utils/attendance/attendance-shift-regions.util.ts"

export interface IReconciledShiftResult {
  region: IShiftRegion
  hasPunches: boolean
  checkInPunch: IAttendancePunchDTO | null
  checkOutPunch: IAttendancePunchDTO | null
  metrics: IComputedAttendanceMetrics
}

export interface IReconcilePunchesOutput {
  results: IReconciledShiftResult[]
  resolvedActionByPunchId: Map<string, IAttendancePunchDirection>
}

/** Filters duplicate unpinned DEVICE punches within the debounce window, preserving the earliest. */
export function deduplicateDevicePunches(
  punches: IAttendancePunchDTO[],
  debounceSeconds = ATTENDANCE_TIME_RULES.DUPLICATE_PUNCH_DEBOUNCE_SECONDS,
): IAttendancePunchDTO[] {
  const debounceMs = debounceSeconds * ATTENDANCE_TIME_RULES.MILLISECONDS_PER_SECOND
  const sorted = [...punches].sort(
    (a, b) => new Date(a.punchedAt).getTime() - new Date(b.punchedAt).getTime(),
  )
  const kept: IAttendancePunchDTO[] = []
  let lastDevicePunchTime: number | null = null

  for (const punch of sorted) {
    const time = new Date(punch.punchedAt).getTime()
    const isPinnedCorrection =
      punch.source === ATTENDANCE_PUNCH_SOURCE.FORGOT_CARD || punch.employeeShiftId != null

    if (isPinnedCorrection) {
      kept.push(punch)
      continue
    }

    if (lastDevicePunchTime !== null && time - lastDevicePunchTime < debounceMs) {
      continue
    }
    kept.push(punch)
    lastDevicePunchTime = time
  }

  return kept
}

/**
 * Pure, idempotent reconciler mapping raw punches onto shift regions via midpoint partitioning.
 * Within each shift, punches <= shiftMid are IN candidates and > shiftMid are OUT candidates.
 * Earliest IN and latest OUT are selected; pinned FORGOT_CARD punches honor their shift/direction.
 */
export function reconcileShiftPunches(params: {
  regions: IShiftRegion[]
  punches: IAttendancePunchDTO[]
  approvedOvertimeByShiftId?: Map<string, number>
  now: Date
}): IReconcilePunchesOutput {
  const { regions, punches, approvedOvertimeByShiftId, now } = params
  const cleanPunches = deduplicateDevicePunches(punches)

  const buckets = new Map<
    string,
    { inCandidates: IAttendancePunchDTO[]; outCandidates: IAttendancePunchDTO[] }
  >()
  for (const region of regions) {
    buckets.set(region.employeeShiftId, { inCandidates: [], outCandidates: [] })
  }

  const regionByShiftId = new Map(regions.map((region) => [region.employeeShiftId, region]))
  const resolvedActionByPunchId = new Map<string, IAttendancePunchDirection>()

  for (const punch of cleanPunches) {
    const punchedAt = new Date(punch.punchedAt)
    const targetRegion = punch.employeeShiftId
      ? (regionByShiftId.get(punch.employeeShiftId) ?? null)
      : resolveRegionForInstant(punchedAt, regions)

    if (!targetRegion) continue

    const bucket = buckets.get(targetRegion.employeeShiftId)
    if (!bucket) continue

    const direction =
      punch.direction ?? classifyPunchDirectionByMidpoint(punchedAt, targetRegion.midpoint)

    resolvedActionByPunchId.set(punch.id, direction)

    if (direction === ATTENDANCE_PUNCH_DIRECTION.IN) {
      bucket.inCandidates.push(punch)
    } else {
      bucket.outCandidates.push(punch)
    }
  }

  const results: IReconciledShiftResult[] = regions.map((region) => {
    const bucket = buckets.get(region.employeeShiftId) ?? {
      inCandidates: [] as IAttendancePunchDTO[],
      outCandidates: [] as IAttendancePunchDTO[],
    }
    const sortByPunchedAt = (list: IAttendancePunchDTO[]) =>
      [...list].sort((a, b) => new Date(a.punchedAt).getTime() - new Date(b.punchedAt).getTime())
    const isPinned = (punch: IAttendancePunchDTO) =>
      punch.source === ATTENDANCE_PUNCH_SOURCE.FORGOT_CARD || punch.employeeShiftId != null

    const sortedIn = sortByPunchedAt(bucket.inCandidates)
    const sortedOut = sortByPunchedAt(bucket.outCandidates)
    const pinnedIn = sortedIn.filter(isPinned)
    const pinnedOut = sortedOut.filter(isPinned)

    // Approved FORGOT_CARD corrections override erroneous raw DEVICE punches for the same direction.
    const latestCreated = (list: IAttendancePunchDTO[]) =>
      [...list].sort((a, b) => {
        const createdA = a.createdAt ? new Date(a.createdAt).getTime() : 0
        const createdB = b.createdAt ? new Date(b.createdAt).getTime() : 0
        return (
          createdA - createdB || new Date(a.punchedAt).getTime() - new Date(b.punchedAt).getTime()
        )
      })[list.length - 1] ?? null

    const checkInPunch = pinnedIn.length > 0 ? latestCreated(pinnedIn) : (sortedIn[0] ?? null)
    const checkOutPunch =
      pinnedOut.length > 0 ? latestCreated(pinnedOut) : (sortedOut[sortedOut.length - 1] ?? null)
    const hasPunches = Boolean(checkInPunch || checkOutPunch)
    const isRegionClosed = now.getTime() >= region.regionEnd.getTime()

    const metrics = computeAttendanceMetrics({
      checkInAt: checkInPunch ? new Date(checkInPunch.punchedAt) : null,
      checkOutAt: checkOutPunch ? new Date(checkOutPunch.punchedAt) : null,
      shift: region.shift,
      shiftDate: region.date,
      approvedOvertimeMinutes: approvedOvertimeByShiftId?.get(region.employeeShiftId) ?? 0,
      isRegionClosed,
    })

    return {
      region,
      hasPunches,
      checkInPunch,
      checkOutPunch,
      metrics,
    }
  })

  return { results, resolvedActionByPunchId }
}
