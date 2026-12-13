/**
 * Contracts for Capacity Copilot data access.
 * These types intentionally describe project capacity forecasting only, not Project Task assignment.
 */
export interface IForecastProjectCapacityDto {
  weekStart: string
  lookbackWeeks?: number
}

export interface ICapacityProjectMemberRow {
  employeeId: string
  fullName: string
  workScheduleType: string
  roleCode: string
  roleName: string
}

export interface ICapacityVelocityRow {
  estimatedHours: number
  spentHours: number
}

export interface ICapacityDeliveryHistoryRow {
  weekStart: string
  spentHours: number
  completedPercent: number
}

export interface ICapacityProjectRow {
  id: string
  name: string
  dealTargetPercent: number
}

export interface ICapacityAvailabilityRow {
  employeeId: string
  status: string
  days: Array<{
    isBusyAllDay: boolean
    slots: Array<{
      startTime: number
      endTime: number
    }>
  }>
}

export interface ICapacityCopilotRepository {
  getProjectDealTargetPercent(projectId: string): Promise<number | null | undefined>
  listProjectsWithDealTarget(): Promise<ICapacityProjectRow[]>
  listProjectsByEmployeeWithDealTarget(employeeId: string): Promise<ICapacityProjectRow[]>
  listProjectMembers(projectId: string): Promise<ICapacityProjectMemberRow[]>
  listWeeklyAvailabilities(weekStart: Date): Promise<ICapacityAvailabilityRow[]>
  getEmployeeVelocity(employeeId: string): Promise<ICapacityVelocityRow>
  listDeliveryHistory(
    projectId: string,
    beforeWeekStart: Date,
    lookbackWeeks: number,
  ): Promise<ICapacityDeliveryHistoryRow[]>
}
