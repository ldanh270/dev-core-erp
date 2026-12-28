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

  async listMyAdvances(req: Request, res: Response) {
    const employeeId = (req as IAuthenticatedRequest).user.empId
    const data = await this.service.listMyAdvances(employeeId)
    res.status(HttpStatusCode.OK).json({ data })
  }

  async requestPersonalAdvance(req: Request, res: Response) {
    const employeeId = (req as IAuthenticatedRequest).user.empId
    const dto = createPersonalAdvanceSchema.parse(req.body)
    const data = await this.service.requestPersonalAdvance(employeeId, dto)
    res.status(HttpStatusCode.CREATED).json({ data })
  }

  async cancelPersonalAdvance(req: Request, res: Response) {
    const employeeId = (req as IAuthenticatedRequest).user.empId
    const id = req.params.id as string
    const data = await this.service.cancelPersonalAdvance(id, employeeId)
    res.status(HttpStatusCode.OK).json({ data })
  }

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
    res.status(HttpStatusCode.OK).json({ data })
  }

  async listAdvanceBatches(_req: Request, res: Response) {
    const data = await this.service.listAdvanceBatches()
    res.status(HttpStatusCode.OK).json({ data })
  }

  async previewAdvanceBatch(req: Request, res: Response) {
    const dto = createAdvanceBatchSchema.parse(req.body)
    const data = await this.service.previewAdvanceBatch(dto)
    res.status(HttpStatusCode.OK).json({ data })
  }

  async createAdvanceBatch(req: Request, res: Response) {
    const actorId = (req as IAuthenticatedRequest).user.empId
    const dto = createAdvanceBatchSchema.parse(req.body)
    const data = await this.service.createAdvanceBatch(dto, actorId)
    res.status(HttpStatusCode.CREATED).json({ data })
  }

  async approveAdvance(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const data = await this.service.approveAdvance(id, actorId)
    res.status(HttpStatusCode.OK).json({ data })
  }

  async rejectAdvance(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const { reason } = rejectAdvanceSchema.parse(req.body)
    const data = await this.service.rejectAdvance(id, actorId, reason)
    res.status(HttpStatusCode.OK).json({ data })
  }

  async disburseAdvance(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const data = await this.service.disburseAdvance(id, actorId)
    res.status(HttpStatusCode.OK).json({ data })
  }

  async disburseBatch(req: Request, res: Response) {
    const batchId = req.params.batchId as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const data = await this.service.disburseBatch(batchId, actorId)
    res.status(HttpStatusCode.OK).json({ data })
  }

  async settleOutsidePayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const { reason } = settleOutsideAdvanceSchema.parse(req.body)
    const data = await this.service.settleOutsidePayroll(id, actorId, reason)
    res.status(HttpStatusCode.OK).json({ data })
  }

  async listTerminatedWithDebt(_req: Request, res: Response) {
    const data = await this.service.listTerminatedWithDebt()
    res.status(HttpStatusCode.OK).json({ data })
  }
}
