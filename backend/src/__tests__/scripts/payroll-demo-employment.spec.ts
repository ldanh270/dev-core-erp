import { CONTRACT_STATUS } from "@/configs/entities/employee-contract.config.ts"
import {
  getDemoContractEndDate,
  getDemoContractTerms,
  getDemoScheduleDays,
} from "@/scripts/seeders/payroll-demo-employment.util.ts"

it("keeps demo contracts active through the year after the seeded attendance", () => {
  expect(getDemoContractEndDate(new Date("2027-01-31T00:00:00.000Z")).toISOString()).toBe(
    "2028-12-31T00:00:00.000Z",
  )
})

it("uses the employee salary configuration and an active contract for fresh demo data", () => {
  expect(getDemoContractTerms(true, 42_000_000, 15_000_000, CONTRACT_STATUS.EXPIRED)).toEqual({
    salary: 42_000_000,
    status: CONTRACT_STATUS.ACTIVE,
  })
})

it("keeps incremental contract terms and Saturday schedule behavior", () => {
  expect(getDemoContractTerms(false, undefined, 15_000_000, CONTRACT_STATUS.EXPIRED)).toEqual({
    salary: 15_000_000,
    status: CONTRACT_STATUS.EXPIRED,
  })
  expect(getDemoScheduleDays("day", "night", false)).toHaveLength(6)
  expect(getDemoScheduleDays("day", "night", true).map((day) => day.dayOfWeek)).toEqual([
    1, 2, 3, 4, 5,
  ])
})
