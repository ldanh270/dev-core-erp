import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { schedulesApi } from "@/lib/api/attendance.api"
import type { IEmployeeShiftSummary } from "@/types/attendance.types"

import { useQuery } from "@tanstack/react-query"

/** Options for fetching employee and swap-partner shifts inside application creation forms. */
export interface IUseApplicationShiftsOptions {
  type: string
  startDate?: string
  swapWithEmployeeId?: string
  swapWithDate?: string
}

/** Return shape of `useApplicationShifts`. */
export interface IUseApplicationShiftsResult {
  shifts: IEmployeeShiftSummary[]
  partnerShifts: IEmployeeShiftSummary[]
}

const SHIFT_REQUIRED_TYPES: readonly string[] = [
  APPLICATION_TYPES.OVERTIME.LABEL,
  APPLICATION_TYPES.LATE_EARLY.LABEL,
  APPLICATION_TYPES.SHIFT_SWAP.LABEL,
  APPLICATION_TYPES.WORK_FROM_HOME.LABEL,
  APPLICATION_TYPES.FORGOT_CARD.LABEL,
]

const APPLICATION_SHIFT_QUERY_KEYS = {
  MY_SHIFTS: (startDate: string) => ["schedules", "my-shifts", startDate] as const,
  PARTNER_SHIFTS: (employeeId: string, swapDate: string) =>
    ["schedules", "employee-shifts", employeeId, swapDate] as const,
} as const

/**
 * Loads the current employee's shifts for the chosen date and, for shift-swap requests,
 * the partner employee's shifts on the target swap date via TanStack Query.
 *
 * @param options - Application type, target date, and optional shift-swap partner parameters.
 * @returns Lists of matching own shifts and partner shifts (defaulting to empty arrays).
 */
export function useApplicationShifts({
  type,
  startDate,
  swapWithEmployeeId,
  swapWithDate,
}: IUseApplicationShiftsOptions): IUseApplicationShiftsResult {
  const shouldFetchOwnShifts = Boolean(startDate && SHIFT_REQUIRED_TYPES.includes(type))
  const shouldFetchPartnerShifts = Boolean(
    type === APPLICATION_TYPES.SHIFT_SWAP.LABEL && swapWithEmployeeId && swapWithDate,
  )

  const { data: shifts = [] } = useQuery({
    queryKey: APPLICATION_SHIFT_QUERY_KEYS.MY_SHIFTS(startDate ?? ""),
    queryFn: () => schedulesApi.getMyShifts(startDate ?? "", startDate ?? ""),
    enabled: shouldFetchOwnShifts,
  })

  const { data: partnerShifts = [] } = useQuery({
    queryKey: APPLICATION_SHIFT_QUERY_KEYS.PARTNER_SHIFTS(
      swapWithEmployeeId ?? "",
      swapWithDate ?? "",
    ),
    queryFn: () =>
      schedulesApi.getShiftsByEmployee(
        swapWithEmployeeId ?? "",
        swapWithDate ?? "",
        swapWithDate ?? "",
      ),
    enabled: shouldFetchPartnerShifts,
  })

  return { shifts, partnerShifts }
}
