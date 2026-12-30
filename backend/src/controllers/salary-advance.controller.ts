import {
  SALARY_ADVANCE_SOURCES,
  SALARY_ADVANCE_STATUSES,
} from "@/configs/entities/payroll.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  createAdvanceBatchSchema,
  createPersonalAdvanceSchema,
  rejectAdvanceSchema,
  settleOutsideAdvanceSchema,
} from "@/schemas/payroll.schema.ts"
import { IAuthenticatedRequest } from "@/types/auth.types.ts"
import { IListSalaryAdvancesFilter, ISalaryAdvanceService } from "@/types/payroll.types.ts"

import { Request, Response } from "express"

/**
 * HTTP controller for employee self-service and HR/Finance `SalaryAdvance` endpoints.
 * Validates inputs at the boundary and delegates lifecycle rules to `ISalaryAdvanceService`.
 *
 * @layer Controller
 */
export class SalaryAdvanceController {
  constructor(private readonly service: ISalaryAdvanceService) {
    this.listMyAdvances = this.listMyAdvances.bind(this)
    this.requestPersonalAdvance = this.requestPersonalAdvance.bind(this)
    this.cancelPersonalAdvance = this.cancelPersonalAdvance.bind(this)
    this.listAdvances = this.listAdvances.bind(this)
    this.listAdvanceBatches = this.listAdvanceBatches.bind(this)
    this.previewAdvanceBatch = this.previewAdvanceBatch.bind(this)
    this.createAdvanceBatch = this.createAdvanceBatch.bind(this)
    this.approveAdvance = this.approveAdvance.bind(this)
    this.rejectAdvance = this.rejectAdvance.bind(this)
    this.disburseAdvance = this.disburseAdvance.bind(this)
    this.disburseBatch = this.disburseBatch.bind(this)
    this.settleOutsidePayroll = this.settleOutsidePayroll.bind(this)
    this.listTerminatedWithDebt = this.listTerminatedWithDebt.bind(this)
  }

  /**
   * Lists all salary advance requests belonging to the authenticated employee.
   *
   * @param req - Authenticated request populated with session employee ID.
   * @param res - Express response returning `{ data: ISalaryAdvance[] }`.
   */
  async listMyAdvances(req: Request, res: Response) {
    const employeeId = (req as IAuthenticatedRequest).user.empId
    const data = await this.service.listMyAdvances(employeeId)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * Submits a personal salary advance request for the authenticated employee.
   *
   * @param req - Authenticated request carrying `createPersonalAdvanceSchema` body.
   * @param res - Express response returning `201 Created` with the created advance.
   */
  async requestPersonalAdvance(req: Request, res: Response) {
    const employeeId = (req as IAuthenticatedRequest).user.empId
    const dto = createPersonalAdvanceSchema.parse(req.body)
    const data = await this.service.requestPersonalAdvance(employeeId, dto)
    res.status(HttpStatusCode.CREATED).json({ data, error: null })
  }

  /**
   * Cancels a pending personal salary advance owned by the authenticated employee.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning the cancelled advance record.
   */
  async cancelPersonalAdvance(req: Request, res: Response) {
    const employeeId = (req as IAuthenticatedRequest).user.empId
    const id = req.params.id as string
    const data = await this.service.cancelPersonalAdvance(id, employeeId)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * Lists organization-wide salary advances filtered by status, source, employee, period, or active debt.
   *
   * @param req - Express request carrying optional advance query filters.
   * @param res - Express response returning filtered advance records.
   */
  async listAdvances(req: Request, res: Response) {
    const { status, source, employeeId, month, year, hasRemainingDebt } = req.query
    const filter: IListSalaryAdvancesFilter = {}
    if (
      typeof status === "string" &&
      (SALARY_ADVANCE_STATUSES as readonly string[]).includes(status)
    ) {
      filter.status = status as IListSalaryAdvancesFilter["status"]
    }
    if (
      typeof source === "string" &&
      (SALARY_ADVANCE_SOURCES as readonly string[]).includes(source)
    ) {
      filter.source = source as IListSalaryAdvancesFilter["source"]
    }
    if (typeof employeeId === "string" && employeeId) filter.employeeId = employeeId
    if (month) filter.month = Number(month)
    if (year) filter.year = Number(year)
    if (hasRemainingDebt === "true") filter.hasRemainingDebt = true

    const data = await this.service.listAdvances(filter)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * Lists all company-initiated salary advance batches ordered newest first.
   *
   * @param _req - Express request (unused).
   * @param res - Express response returning batch summary rows.
   */
  async listAdvanceBatches(_req: Request, res: Response) {
    const data = await this.service.listAdvanceBatches()
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * Evaluates target scope and soft warnings for a company advance batch without persisting it.
   *
   * @param req - Express request carrying `createAdvanceBatchSchema` body.
   * @param res - Express response returning matched employees and total disbursement preview.
   */
  async previewAdvanceBatch(req: Request, res: Response) {
    const dto = createAdvanceBatchSchema.parse(req.body)
    const data = await this.service.previewAdvanceBatch(dto)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * Creates a company salary advance batch and generates individual employee advance rows.
   *
   * @param req - Authenticated request carrying `createAdvanceBatchSchema` body.
   * @param res - Express response returning `201 Created` with the created batch.
   */
  async createAdvanceBatch(req: Request, res: Response) {
    const actorId = (req as IAuthenticatedRequest).user.empId
    const dto = createAdvanceBatchSchema.parse(req.body)
    const data = await this.service.createAdvanceBatch(dto, actorId)
    res.status(HttpStatusCode.CREATED).json({ data, error: null })
  }

  /**
   * Approves a pending salary advance so it becomes eligible for disbursement.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning the approved advance.
   */
  async approveAdvance(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const data = await this.service.approveAdvance(id, actorId)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * Rejects a pending salary advance with a mandatory rejection reason.
   *
   * @param req - Authenticated request with `:id` param and `rejectAdvanceSchema` body.
   * @param res - Express response returning the rejected advance.
   */
  async rejectAdvance(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const { reason } = rejectAdvanceSchema.parse(req.body)
    const data = await this.service.rejectAdvance(id, actorId, reason)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * Marks an approved salary advance as disbursed and activates payroll offset tracking.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning the disbursed advance.
   */
  async disburseAdvance(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const data = await this.service.disburseAdvance(id, actorId)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * Bulk-disburses all approved advances belonging to a company advance batch.
   *
   * @param req - Authenticated request with `:batchId` path parameter.
   * @param res - Express response returning batch disbursement summary.
   */
  async disburseBatch(req: Request, res: Response) {
    const batchId = req.params.batchId as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const data = await this.service.disburseBatch(batchId, actorId)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * Settles an employee's remaining advance balance outside of payroll (e.g. direct bank repayment).
   *
   * @param req - Authenticated request with `:id` param and `settleOutsideAdvanceSchema` body.
   * @param res - Express response returning the settled advance record.
   */
  async settleOutsidePayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const { reason } = settleOutsideAdvanceSchema.parse(req.body)
    const data = await this.service.settleOutsidePayroll(id, actorId, reason)
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }

  /**
   * Lists terminated or inactive employees who still carry unsettled salary advance debt.
   *
   * @param _req - Express request (unused).
   * @param res - Express response returning outstanding debt records for offboarding follow-up.
   */
  async listTerminatedWithDebt(_req: Request, res: Response) {
    const data = await this.service.listTerminatedWithDebt()
    res.status(HttpStatusCode.OK).json({ data, error: null })
  }
}
