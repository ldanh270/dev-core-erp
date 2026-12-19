import { WEEKLY_SCHEDULE_SETTINGS_ID } from "@/configs/entities/attendance.config.ts"

import { PrismaClient } from "@prisma/client"

/** Singleton primary key for global payroll automation settings. */
export const PAYROLL_SETTINGS_ID = "GLOBAL"

/** Persistence contract for payroll automation schedule settings. */
export interface IPayrollSettingsRecord {
  id?: string
  triggerDay: number
  triggerHour: number
  triggerMinute: number
  approvalDay: number
  approvalHour: number
  approvalMinute: number
  updatedById?: string | null
  updatedAt?: Date
}

/** Input payload for upserting global payroll automation settings. */
export interface IUpsertPayrollSettingsInput {
  triggerDay: number
  triggerHour?: number
  triggerMinute?: number
  approvalDay: number
  approvalHour?: number
  approvalMinute?: number
  updatedById: string
}

/** Persistence contract for weekly shift generation settings. */
export interface IWeeklyScheduleSettingsRecord {
  id?: string
  triggerDayOfWeek: number
  triggerHour: number
  triggerMinute: number
  updatedById?: string | null
  updatedAt?: Date
}

/** Input payload for upserting weekly schedule automation settings. */
export interface IUpsertWeeklyScheduleSettingsInput {
  triggerDayOfWeek: number
  triggerHour: number
  triggerMinute: number
  updatedById: string
}

/**
 * Repository contract encapsulating database persistence for system automation settings.
 *
 * @pattern Repository
 * @layer   Repository
 */
export interface ISystemSettingsRepository {
  /** Fetches the persisted global payroll settings row, or `null` when uninitialized. */
  findPayrollSettings(): Promise<IPayrollSettingsRecord | null>
  /** Satisfies `PayrollService`'s settings port by returning persisted or default payroll settings. */
  findGlobal(): Promise<IPayrollSettingsRecord>
  /** Upserts the singleton global payroll automation settings record. */
  upsertPayrollSettings(input: IUpsertPayrollSettingsInput): Promise<IPayrollSettingsRecord>
  /** Fetches the persisted weekly schedule settings row, or `null` when uninitialized. */
  findWeeklyScheduleSettings(): Promise<IWeeklyScheduleSettingsRecord | null>
  /** Upserts the singleton weekly schedule automation settings record. */
  upsertWeeklyScheduleSettings(
    input: IUpsertWeeklyScheduleSettingsInput,
  ): Promise<IWeeklyScheduleSettingsRecord>
}

/** Default fallback payroll automation schedule used until an admin saves custom values. */
export const DEFAULT_PAYROLL_SETTINGS: IPayrollSettingsRecord = {
  triggerDay: 1,
  triggerHour: 0,
  triggerMinute: 0,
  approvalDay: 10,
  approvalHour: 0,
  approvalMinute: 0,
}

/**
 * Prisma implementation of `ISystemSettingsRepository` isolating settings tables from HTTP routes.
 *
 * @pattern Repository
 * @layer   Repository
 */
export class PrismaSystemSettingsRepository implements ISystemSettingsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Reads the global payroll settings row from PostgreSQL.
   *
   * @returns Persisted payroll settings record, or `null` if not yet configured.
   */
  async findPayrollSettings(): Promise<IPayrollSettingsRecord | null> {
    return this.prisma.payrollSettings.findUnique({ where: { id: PAYROLL_SETTINGS_ID } })
  }

  /**
   * Returns persisted global payroll settings or falls back to `DEFAULT_PAYROLL_SETTINGS`.
   *
   * @returns Active payroll automation configuration for service and cron consumers.
   */
  async findGlobal(): Promise<IPayrollSettingsRecord> {
    const existing = await this.findPayrollSettings()
    return existing ?? DEFAULT_PAYROLL_SETTINGS
  }

  /**
   * Creates or updates the singleton global payroll automation settings row.
   *
   * @param input - Validated trigger/approval day and time schedule with acting employee ID.
   * @returns Persisted payroll settings record.
   */
  async upsertPayrollSettings(input: IUpsertPayrollSettingsInput): Promise<IPayrollSettingsRecord> {
    return this.prisma.payrollSettings.upsert({
      where: { id: PAYROLL_SETTINGS_ID },
      create: {
        id: PAYROLL_SETTINGS_ID,
        triggerDay: input.triggerDay,
        triggerHour: input.triggerHour ?? 0,
        triggerMinute: input.triggerMinute ?? 0,
        approvalDay: input.approvalDay,
        approvalHour: input.approvalHour ?? 0,
        approvalMinute: input.approvalMinute ?? 0,
        updatedById: input.updatedById,
      },
      update: {
        triggerDay: input.triggerDay,
        triggerHour: input.triggerHour,
        triggerMinute: input.triggerMinute,
        approvalDay: input.approvalDay,
        approvalHour: input.approvalHour,
        approvalMinute: input.approvalMinute,
        updatedById: input.updatedById,
      },
    })
  }

  /**
   * Reads the singleton weekly schedule settings row from PostgreSQL.
   *
   * @returns Persisted weekly schedule settings record, or `null` if not yet configured.
   */
  async findWeeklyScheduleSettings(): Promise<IWeeklyScheduleSettingsRecord | null> {
    return this.prisma.weeklyScheduleSettings.findUnique({
      where: { id: WEEKLY_SCHEDULE_SETTINGS_ID },
    })
  }

  /**
   * Creates or updates the singleton weekly schedule automation settings row.
   *
   * @param input - Validated day-of-week and time trigger with acting employee ID.
   * @returns Persisted weekly schedule settings record.
   */
  async upsertWeeklyScheduleSettings(
    input: IUpsertWeeklyScheduleSettingsInput,
  ): Promise<IWeeklyScheduleSettingsRecord> {
    return this.prisma.weeklyScheduleSettings.upsert({
      where: { id: WEEKLY_SCHEDULE_SETTINGS_ID },
      create: {
        id: WEEKLY_SCHEDULE_SETTINGS_ID,
        triggerDayOfWeek: input.triggerDayOfWeek,
        triggerHour: input.triggerHour,
        triggerMinute: input.triggerMinute,
        updatedById: input.updatedById,
      },
      update: {
        triggerDayOfWeek: input.triggerDayOfWeek,
        triggerHour: input.triggerHour,
        triggerMinute: input.triggerMinute,
        updatedById: input.updatedById,
      },
    })
  }
}
