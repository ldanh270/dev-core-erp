export interface ISeedContext {
  isFreshSeed?: boolean
  adminId: string
  employees: Array<{ id: string; position: string | null; username: string }>
  workingShiftIds: string[]
  shiftScheduleMap: Record<string, string> // employeeId → scheduleId
  employeeShiftIds: string[]
  salaryComponentIds: string[]
  payslipTemplateIds: string[]
  salaryConfigMap: Record<string, string> // employeeId → configId
  payrollIds: string[]
  projectIds: string[]
}

/** Executes the create empty context seeding step. */
export function createEmptyContext(): ISeedContext {
  return {
    adminId: "",
    employees: [],
    workingShiftIds: [],
    shiftScheduleMap: {},
    employeeShiftIds: [],
    salaryComponentIds: [],
    payslipTemplateIds: [],
    salaryConfigMap: {},
    payrollIds: [],
    projectIds: [],
  }
}
