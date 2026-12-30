import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createLeaveAdjustmentSchema,
  leaveYearQuerySchema,
  listLeaveBalancesQuerySchema,
  previewLeaveFormulaSchema,
  updateLeavePolicySchema,
} from "@/schemas/leave.schema.ts"
import type { ILeaveBalanceService } from "@/types/leave.types.ts"
import { AppError } from "@/utils/error.util.ts"
import { getVnCurrentYear } from "@/utils/vn-time.util.ts"

import type { Request, Response } from "express"

/**
 * HTTP controller for leave policy settings, employee leave balances, and adjustment ledger.
 * Parses validated inputs and delegates all authorization-scoped business logic to `ILeaveBalanceService`.
 *
 * @layer Controller
 */
export class LeaveBalanceController {
  constructor(private readonly service: ILeaveBalanceService) {
    this.getMyBalance = this.getMyBalance.bind(this)
    this.getPolicy = this.getPolicy.bind(this)
    this.updatePolicy = this.updatePolicy.bind(this)
    this.previewFormula = this.previewFormula.bind(this)
    this.listBalances = this.listBalances.bind(this)
    this.getEmployeeBalance = this.getEmployeeBalance.bind(this)
    this.createAdjustment = this.createAdjustment.bind(this)
  }

  /**
   * Returns the authenticated employee's leave balance summary and adjustment ledger for the requested year.
   *
   * @param req - Authenticated request with optional `year` query parameter.
   * @param res - Express response returning `{ data: ILeaveBalanceSummaryDTO }`.
   * @throws {AppError} With `401 Unauthorized` when session employee ID is absent.
   */
  async getMyBalance(req: IAuthRequest, res: Response): Promise<void> {
    const userId = this.requireCallerId(req)
    const { year } = leaveYearQuerySchema.parse(req.query)
    const data = await this.service.getEmployeeBalance(userId, year ?? getVnCurrentYear())
    res.status(HttpStatusCode.OK).json({ data })
  }

  /**
   * Retrieves the effective organizational leave policy settings (persisted or system defaults).
   *
   * @param _req - Express request (unused).
   * @param res - Express response returning `{ data: ILeavePolicySettingsDTO }`.
   */
  async getPolicy(_req: Request, res: Response): Promise<void> {
    const data = await this.service.getEffectivePolicy()
    res.status(HttpStatusCode.OK).json({ data })
  }

  /**
   * Validates and persists updated leave policy rules and quota/carry-over formulas.
   *
   * @param req - Authenticated request carrying `updateLeavePolicySchema` payload.
   * @param res - Express response returning `{ data: ILeavePolicySettingsDTO }`.
   * @throws {AppError} With `401 Unauthorized` when session employee ID is absent.
   */
  async updatePolicy(req: IAuthRequest, res: Response): Promise<void> {
    const userId = this.requireCallerId(req)
    const body = updateLeavePolicySchema.parse(req.body)
    const data = await this.service.updatePolicy(body, userId)
    res.status(HttpStatusCode.OK).json({ data })
  }

  /**
   * Evaluates a draft quota or carry-over formula against sample employee parameters without persisting changes.
   *
   * @param req - Express request carrying `previewLeaveFormulaSchema` payload.
   * @param res - Express response returning `{ data: IPreviewLeaveFormulaResultDTO }`.
   */
  async previewFormula(req: Request, res: Response): Promise<void> {
    const body = previewLeaveFormulaSchema.parse(req.body)
    const data = await this.service.previewFormula(body)
    res.status(HttpStatusCode.OK).json({ data })
  }

  /**
   * Lists workforce leave balances scoped to the caller's RBAC visibility (`ALL` vs `SUBORDINATES`).
   *
   * @param req - Authenticated request carrying pagination, search, and `year` query parameters.
   * @param res - Express response returning paginated `{ data, meta }` envelope.
   * @throws {AppError} With `401 Unauthorized` when session employee ID is absent.
   */
  async listBalances(req: IAuthRequest, res: Response): Promise<void> {
    const callerId = this.requireCallerId(req)
    const parsed = listLeaveBalancesQuerySchema.parse(req.query)
    const targetYear = parsed.year ?? getVnCurrentYear()

    if (this.service.listCompanyBalancesForCaller) {
      const result = await this.service.listCompanyBalancesForCaller(callerId, {
        year: targetYear,
        page: parsed.page,
        pageSize: parsed.pageSize,
        search: parsed.search,
      })
      res.status(HttpStatusCode.OK).json({ data: result.data, meta: result.meta })
      return
    }

    const data = await this.service.listCompanyBalances(targetYear, {
      page: parsed.page,
      pageSize: parsed.pageSize,
      search: parsed.search,
    })
    res.status(HttpStatusCode.OK).json({ data })
  }

  /**
   * Retrieves a target employee's leave balance summary after enforcing caller visibility scope.
   *
   * @param req - Authenticated request with `:employeeId` path param and optional `year` query param.
   * @param res - Express response returning `{ data: ILeaveBalanceSummaryDTO }`.
   * @throws {AppError} With `401 Unauthorized` or `403 Forbidden` when caller lacks scope.
   */
  async getEmployeeBalance(req: IAuthRequest, res: Response): Promise<void> {
    const callerId = this.requireCallerId(req)
    const employeeId = req.params.employeeId as string
    const { year } = leaveYearQuerySchema.parse(req.query)
    const targetYear = year ?? getVnCurrentYear()

    const data = this.service.getEmployeeBalanceForCaller
      ? await this.service.getEmployeeBalanceForCaller(callerId, employeeId, targetYear)
      : await this.service.getEmployeeBalance(employeeId, targetYear)

    res.status(HttpStatusCode.OK).json({ data })
  }

  /**
   * Records a manual leave balance adjustment entry (grant, deduction, or encashment) for an employee.
   *
   * @param req - Authenticated request with `:employeeId` param and `createLeaveAdjustmentSchema` body.
   * @param res - Express response returning `201 Created` with `{ data: ILeaveBalanceAdjustmentDTO }`.
   * @throws {AppError} With `401 Unauthorized` when session employee ID is absent.
   */
  async createAdjustment(req: IAuthRequest, res: Response): Promise<void> {
    const userId = this.requireCallerId(req)
    const employeeId = req.params.employeeId as string
    const body = createLeaveAdjustmentSchema.parse(req.body)
    const data = await this.service.createAdjustment(employeeId, body, userId)
    res.status(HttpStatusCode.CREATED).json({ data })
  }

  /**
   * Extracts the authenticated caller's employee ID or throws a `401 Unauthorized` business error.
   */
  private requireCallerId(req: IAuthRequest): string {
    const callerId = req.user?.empId
    if (!callerId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }
    return callerId
  }
}
