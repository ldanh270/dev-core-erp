/// <reference types="jest" />
import { PERMISSION_CODES } from "@/configs/entities/permission.config.ts"
import { computeShiftLeaveWindow } from "@/utils/leave-shift-window.util.ts"
import { PERMISSION_SCOPE, resolvePermissionScope } from "@/utils/scope-resolver.util.ts"

import * as fs from "node:fs"
import * as path from "node:path"

describe("RBAC Scope Resolver & Canonical Permission Registry", () => {
  it("resolves ALL -> SUBORDINATES -> OWN -> NONE hierarchically", () => {
    expect(
      resolvePermissionScope(
        { permissions: new Set(["leave.balance.read.all"]) },
        "leave.balance.read",
      ),
    ).toBe(PERMISSION_SCOPE.ALL)

    expect(
      resolvePermissionScope(
        { permissions: new Set(["leave.balance.read.subordinates", "leave.balance.read"]) },
        "leave.balance.read",
      ),
    ).toBe(PERMISSION_SCOPE.SUBORDINATES)

    expect(
      resolvePermissionScope(
        { permissions: new Set(["leave.balance.read"]) },
        "leave.balance.read",
      ),
    ).toBe(PERMISSION_SCOPE.OWN)

    expect(resolvePermissionScope({ permissions: new Set() }, "leave.balance.read")).toBe(
      PERMISSION_SCOPE.NONE,
    )
  })

  it("ensures every permission code in PERMISSION_CODES is seeded in 00-rbac.seeder.ts", () => {
    const seederPath = path.resolve(process.cwd(), "src/scripts/seeders/00-rbac.seeder.ts")
    const seederSource = fs.readFileSync(seederPath, "utf8")

    const missingInSeeder = PERMISSION_CODES.filter(
      (code) => !seederSource.includes(`code: "${code}"`),
    )
    expect(missingInSeeder).toEqual([])
  })
})

describe("Partial-Shift Leave Window Geometry", () => {
  const standardShift = {
    startTime: 480, // 08:00
    endTime: 1020, // 17:00
    breakStartTime: 720, // 12:00
    breakEndTime: 780, // 13:00
    workDayValue: 1,
  }

  it("splits MORNING and AFTERNOON around the unpaid break accurately", () => {
    const morning = computeShiftLeaveWindow(standardShift, "MORNING")
    expect(morning.deductedDays).toBe(0.5)
    expect(morning.isFullShiftLeave).toBe(false)
    expect(morning.requiredWorkStartMinute).toBe(780) // Afternoon starts at 13:00
    expect(morning.requiredWorkEndMinute).toBe(1020)

    const afternoon = computeShiftLeaveWindow(standardShift, "AFTERNOON")
    expect(afternoon.deductedDays).toBe(0.5)
    expect(afternoon.isFullShiftLeave).toBe(false)
    expect(afternoon.requiredWorkStartMinute).toBe(480)
    expect(afternoon.requiredWorkEndMinute).toBe(720) // Morning ends at 12:00
  })

  it("scales proportionally with fractional shift workDayValue (e.g. 0.5 half-shift)", () => {
    const halfShift = {
      startTime: 480,
      endTime: 720,
      breakStartTime: null,
      breakEndTime: null,
      workDayValue: 0.5,
    }
    const morningHalf = computeShiftLeaveWindow(halfShift, "MORNING")
    expect(morningHalf.deductedDays).toBe(0.25)
    expect(morningHalf.isFullShiftLeave).toBe(false)
  })
})
