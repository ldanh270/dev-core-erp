import { DAY_OF_WEEK_VALUES } from "@/configs/entities/attendance.config.ts"
import { getDefaultWeeklyScheduleSettings } from "@/libs/weekly-schedule-cron.ts"
import {
  DEFAULT_PAYROLL_SETTINGS,
  IPayrollSettingsRecord,
  ISystemSettingsRepository,
  IWeeklyScheduleSettingsRecord,
} from "@/repositories/system-settings.repository.ts"
import { ValidationError } from "@/utils/error.util.ts"

/** Raw HTTP body fields accepted when updating payroll automation settings. */
export interface IUpdatePayrollSettingsInput {
  triggerDay?: unknown
  triggerHour?: unknown
  triggerMinute?: unknown
  approvalDay?: unknown
  approvalHour?: unknown
  approvalMinute?: unknown
}

/** Raw HTTP body fields accepted when updating weekly schedule automation settings. */
export interface IUpdateWeeklyScheduleSettingsInput {
  triggerDayOfWeek?: unknown
  triggerHour?: unknown
  triggerMinute?: unknown
}

/**
 * Service contract enforcing business validation rules on system automation settings.
 *
 * @layer Service
 */
export interface ISystemSettingsService {
  /** Returns active global payroll automation settings (falling back to defaults). */
  getPayrollSettings(): Promise<IPayrollSettingsRecord>
  /** Validates and persists updated global payroll automation settings. */
  updatePayrollSettings(
    input: IUpdatePayrollSettingsInput,
    updatedById: string,
  ): Promise<IPayrollSettingsRecord>
  /** Returns active weekly schedule automation settings (falling back to defaults). */
  getWeeklyScheduleSettings(): Promise<IWeeklyScheduleSettingsRecord>
  /** Validates and persists updated weekly schedule automation settings. */
  updateWeeklyScheduleSettings(
    input: IUpdateWeeklyScheduleSettingsInput,
    updatedById: string,
  ): Promise<IWeeklyScheduleSettingsRecord>
}

/**
 * Validates and manages global payroll and weekly schedule automation settings.
 *
 * @layer Service
 */
export class SystemSettingsService implements ISystemSettingsService {
  constructor(private readonly repository: ISystemSettingsRepository) {}

  /**
   * Retrieves the current global payroll automation schedule, defaulting when unconfigured.
   *
   * @returns Persisted or default payroll settings record.
   */
  async getPayrollSettings(): Promise<IPayrollSettingsRecord> {
    const existing = await this.repository.findPayrollSettings()
    return existing ?? DEFAULT_PAYROLL_SETTINGS
  }

  /**
   * Validates payroll trigger/approval day ordering (1–28, `approvalDay >= triggerDay`)
   * and time bounds before persisting to PostgreSQL.
   *
   * @param input - Candidate schedule fields from client payload.
   * @param updatedById - CUID of the acting administrator.
   * @returns Persisted payroll settings record.
   * @throws {ValidationError} When day or time values are missing or out of range.
   */
  async updatePayrollSettings(
    input: IUpdatePayrollSettingsInput,
    updatedById: string,
  ): Promise<IPayrollSettingsRecord> {
    const { triggerDay, triggerHour, triggerMinute, approvalDay, approvalHour, approvalMinute } =
      input

    this.assertDayOfMonth(triggerDay, "Trigger day")
    this.assertDayOfMonth(approvalDay, "Approval day")
    this.assertTimeUnit(triggerHour, 23, "Trigger hour")
    this.assertTimeUnit(approvalHour, 23, "Approval hour")
    this.assertTimeUnit(triggerMinute, 59, "Trigger minute")
    this.assertTimeUnit(approvalMinute, 59, "Approval minute")

    if (triggerDay === undefined || approvalDay === undefined) {
      throw new ValidationError("Payroll creation and approval days are required")
    }

    // Approval must happen on or after generation so employees have a payslip feedback window.
    if (Number(approvalDay) < Number(triggerDay)) {
      throw new ValidationError(
        "Approval day must be greater than or equal to payroll creation day",
      )
    }

    return this.repository.upsertPayrollSettings({
      triggerDay: Number(triggerDay),
      triggerHour: triggerHour !== undefined ? Number(triggerHour) : undefined,
      triggerMinute: triggerMinute !== undefined ? Number(triggerMinute) : undefined,
      approvalDay: Number(approvalDay),
      approvalHour: approvalHour !== undefined ? Number(approvalHour) : undefined,
      approvalMinute: approvalMinute !== undefined ? Number(approvalMinute) : undefined,
      updatedById,
    })
  }

  /**
   * Retrieves the weekly shift generation cron schedule, falling back to system defaults.
   *
   * @returns Persisted or default weekly schedule settings record.
   */
  async getWeeklyScheduleSettings(): Promise<IWeeklyScheduleSettingsRecord> {
    const existing = await this.repository.findWeeklyScheduleSettings()
    return existing ?? getDefaultWeeklyScheduleSettings()
  }

  /**
   * Validates weekday (0–6) and clock time bounds before updating weekly schedule settings.
   *
   * @param input - Candidate weekday/hour/minute values.
   * @param updatedById - CUID of the acting administrator.
   * @returns Persisted weekly schedule settings record.
   * @throws {ValidationError} When weekday or clock time falls outside valid bounds.
   */
  async updateWeeklyScheduleSettings(
    input: IUpdateWeeklyScheduleSettingsInput,
    updatedById: string,
  ): Promise<IWeeklyScheduleSettingsRecord> {
    const day = Number(input.triggerDayOfWeek)
    const hour = input.triggerHour !== undefined ? Number(input.triggerHour) : 7
    const minute = input.triggerMinute !== undefined ? Number(input.triggerMinute) : 0

    if (!DAY_OF_WEEK_VALUES.includes(day as (typeof DAY_OF_WEEK_VALUES)[number])) {
      throw new ValidationError("Ngày kích hoạt phải từ Chủ nhật (0) đến Thứ bảy (6)")
    }
    if (
      !Number.isFinite(hour) ||
      hour < 0 ||
      hour > 23 ||
      !Number.isFinite(minute) ||
      minute < 0 ||
      minute > 59
    ) {
      throw new ValidationError("Thời gian kích hoạt không hợp lệ")
    }

    return this.repository.upsertWeeklyScheduleSettings({
      triggerDayOfWeek: day,
      triggerHour: hour,
      triggerMinute: minute,
      updatedById,
    })
  }

  /** Validates an optional day-of-month value is within 1..28. */
  private assertDayOfMonth(value: unknown, fieldName: string): void {
    if (value !== undefined) {
      const numeric = Number(value)
      if (!Number.isFinite(numeric) || numeric < 1 || numeric > 28) {
        throw new ValidationError(`${fieldName} must be between 1 and 28`)
      }
    }
  }

  /** Validates an optional hour/minute value is within 0..max. */
  private assertTimeUnit(value: unknown, max: number, fieldName: string): void {
    if (value !== undefined) {
      const numeric = Number(value)
      if (!Number.isFinite(numeric) || numeric < 0 || numeric > max) {
        throw new ValidationError(`${fieldName} is invalid`)
      }
    }
  }
}
