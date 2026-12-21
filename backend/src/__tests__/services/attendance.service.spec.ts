import {
  ATTENDANCE_PUNCH_DIRECTION,
  ATTENDANCE_PUNCH_SOURCE,
  ATTENDANCE_STATUS,
} from "@/configs/entities/attendance.config.ts"
import { ATTENDANCE_ERROR_MESSAGES } from "@/configs/messages/attendance.message.ts"
import { AttendanceRecomputeService } from "@/services/attendance-recompute.service.ts"
import { AttendanceService } from "@/services/attendance.service.ts"
import type {
  IAttendancePunchRepository,
  IAttendanceRecordDTO,
  IAttendanceRepository,
  IHolidayRepository,
} from "@/types/attendance.types.ts"
import type { IEmployeeRepository } from "@/types/employee.types.ts"
import type {
  IEmployeeShiftRepository,
  IShiftScheduleRepository,
  IWorkingShiftRepository,
} from "@/types/shift.types.ts"

import { jest } from "@jest/globals"

function atLocal(day: number, hour: number, minute = 0, second = 0) {
  return new Date(Date.UTC(2026, 11, day, hour - 7, minute, second))
}

const campus = { lat: 15.96751, lng: 108.26052 }

const morningShift = {
  id: "shift-1",
  name: "Morning",
  startTime: 8 * 60,
  endTime: 17 * 60,
  breakStartTime: 12 * 60,
  breakEndTime: 13 * 60,
  gpsLat: campus.lat,
  gpsLng: campus.lng,
  gpsRadiusMeters: 500,
  isActive: true,
}

const employeeShiftRow = {
  id: "es-1",
  employeeId: "emp-1",
  shiftId: "shift-1",
  assignedDate: new Date(Date.UTC(2026, 11, 10)),
  scheduleId: null,
  status: "SCHEDULED",
  isOverride: false,
  createdById: "admin-1",
  createdAt: new Date(),
  updatedAt: new Date(),
  shift: morningShift,
}

function buildService(overrides?: {
  shifts?: unknown[]
  isHoliday?: boolean
  hasApprovedWfh?: boolean
  latestPunch?: { id: string; employeeId: string; punchedAt: Date; source: "DEVICE" } | null
  employee?: { id: string; workSchedule?: string } | null
}) {
  const attendanceRepo = {
    upsertReconciledRecord: jest.fn(),
    findByEmployeeAndDate: jest.fn(),
    queryRecords: jest.fn(),
    hasApprovedWorkFromHomeForShift: jest.fn(async () => overrides?.hasApprovedWfh ?? false),
  } as unknown as jest.Mocked<IAttendanceRepository>

  const punchRepo = {
    create: jest.fn(async (data: Parameters<IAttendancePunchRepository["create"]>[0]) => ({
      id: "punch-new",
      employeeId: data.employeeId,
      punchedAt: data.punchedAt,
      lat: data.lat,
      lng: data.lng,
      source: data.source ?? ATTENDANCE_PUNCH_SOURCE.DEVICE,
    })),
    findLatestByEmployee: jest.fn(async () => overrides?.latestPunch ?? null),
    listByEmployeeBetween: jest.fn(async () => []),
  } as unknown as jest.Mocked<IAttendancePunchRepository>

  const employeeShiftRepo = {
    listByEmployeeAndDateRange: jest.fn(async () => overrides?.shifts ?? [employeeShiftRow]),
    ensureShiftForEmployeeDate: jest.fn(async () => employeeShiftRow),
  } as unknown as jest.Mocked<IEmployeeShiftRepository>

  const scheduleRepo = {
    getScheduleByEmployee: jest.fn(async () => null),
  } as unknown as jest.Mocked<IShiftScheduleRepository>

  const holidayRepo = {
    checkIsHoliday: jest.fn(async () => overrides?.isHoliday ?? false),
  } as unknown as jest.Mocked<IHolidayRepository>

  const workingShiftRepo = {
    findById: jest.fn(async () => morningShift),
  } as unknown as jest.Mocked<IWorkingShiftRepository>

  const employeeRepo = {
    findById: jest.fn(
      async () => overrides?.employee ?? { id: "emp-1", workSchedule: "FULL_TIME" },
    ),
    listEmployeesPaginated: jest.fn(async () => ({ data: [], total: 0 })),
  } as unknown as jest.Mocked<IEmployeeRepository>

  const recomputeResultRecord: IAttendanceRecordDTO = {
    id: "rec-1",
    employeeId: "emp-1",
    employeeShiftId: "es-1",
    date: employeeShiftRow.assignedDate,
    status: ATTENDANCE_STATUS.ON_TIME,
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    overtimeMinutes: 0,
    totalWorkMinutes: 0,
  }

  const recomputeService = {
    recomputeForEmployeeDate: jest.fn(async () => ({
      records: [recomputeResultRecord],
      resolvedActionByPunchId: new Map([["punch-new", ATTENDANCE_PUNCH_DIRECTION.IN]]),
    })),
  } as unknown as jest.Mocked<AttendanceRecomputeService>

  const service = new AttendanceService(
    attendanceRepo,
    punchRepo,
    employeeShiftRepo,
    scheduleRepo,
    holidayRepo,
    workingShiftRepo,
    employeeRepo,
    recomputeService,
  )

  return { service, punchRepo, recomputeService }
}

describe("AttendanceService.scan (raw punch + midpoint)", () => {
  it("records a raw punch and returns reconciled record with resolvedAction", async () => {
    const { service, punchRepo, recomputeService } = buildService()
    const result = await service.scan("emp-1", campus, "emp-1", atLocal(10, 8, 0))

    expect(punchRepo.create).toHaveBeenCalledTimes(1)
    expect(recomputeService.recomputeForEmployeeDate).toHaveBeenCalledTimes(1)
    expect(result.resolvedAction).toBe(ATTENDANCE_PUNCH_DIRECTION.IN)
    expect(result.record?.employeeShiftId).toBe("es-1")
  })

  it("rejects duplicate taps inside the 60-second debounce window", async () => {
    const { service, punchRepo } = buildService({
      latestPunch: {
        id: "p-prev",
        employeeId: "emp-1",
        punchedAt: atLocal(10, 8, 0, 0),
        source: ATTENDANCE_PUNCH_SOURCE.DEVICE,
      },
    })

    await expect(service.scan("emp-1", campus, "emp-1", atLocal(10, 8, 0, 30))).rejects.toThrow(
      ATTENDANCE_ERROR_MESSAGES.DUPLICATE_PUNCH,
    )
    expect(punchRepo.create).not.toHaveBeenCalled()
  })

  it("rejects scans on holidays with no assigned shift", async () => {
    const { service, punchRepo } = buildService({ shifts: [], isHoliday: true })

    await expect(service.scan("emp-1", campus, "emp-1", atLocal(10, 8, 0))).rejects.toThrow(
      ATTENDANCE_ERROR_MESSAGES.HOLIDAY_NO_SHIFT,
    )
    expect(punchRepo.create).not.toHaveBeenCalled()
  })

  it("rejects scans on days with no schedule (day off)", async () => {
    const { service } = buildService({ shifts: [] })

    await expect(service.scan("emp-1", campus, "emp-1", atLocal(10, 8, 0))).rejects.toThrow(
      ATTENDANCE_ERROR_MESSAGES.NO_SCHEDULE_TODAY,
    )
  })

  it("rejects scans outside GPS geofence radius", async () => {
    const { service, punchRepo } = buildService()

    await expect(
      service.scan("emp-1", { lat: 16.5, lng: 108.9 }, "emp-1", atLocal(10, 8, 0)),
    ).rejects.toThrow(ATTENDANCE_ERROR_MESSAGES.OUTSIDE_GPS_RADIUS)
    expect(punchRepo.create).not.toHaveBeenCalled()
  })

  it("bypasses GPS geofence when shift has an approved WORK_FROM_HOME application", async () => {
    const { service, punchRepo } = buildService({ hasApprovedWfh: true })

    const result = await service.scan(
      "emp-1",
      { lat: 21.0285, lng: 105.8542 },
      "emp-1",
      atLocal(10, 8, 0),
    )

    expect(punchRepo.create).toHaveBeenCalledTimes(1)
    expect(result.record?.employeeShiftId).toBe("es-1")
  })

  it("rejects scans when requireGps is true but shift coordinates are missing", async () => {
    const { service, punchRepo } = buildService({
      shifts: [
        {
          ...employeeShiftRow,
          shift: {
            ...morningShift,
            requireGps: true,
            gpsLat: null,
            gpsLng: null,
            gpsRadiusMeters: null,
          },
        },
      ],
    })

    await expect(service.scan("emp-1", campus, "emp-1", atLocal(10, 8, 0))).rejects.toThrow(
      ATTENDANCE_ERROR_MESSAGES.SHIFT_GPS_NOT_CONFIGURED,
    )
    expect(punchRepo.create).not.toHaveBeenCalled()
  })

  it("allows scans from any location when requireGps is explicitly false", async () => {
    const { service, punchRepo } = buildService({
      shifts: [
        {
          ...employeeShiftRow,
          shift: {
            ...morningShift,
            requireGps: false,
            gpsLat: null,
            gpsLng: null,
            gpsRadiusMeters: null,
          },
        },
      ],
    })

    await service.scan("emp-1", { lat: 21.0285, lng: 105.8542 }, "emp-1", atLocal(10, 8, 0))
    expect(punchRepo.create).toHaveBeenCalledTimes(1)
  })
})
