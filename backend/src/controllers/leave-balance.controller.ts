import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createLeaveAdjustmentSchema,
  leaveYearQuerySchema,
  previewLeaveFormulaSchema,
  updateLeavePolicySchema,
} from "@/schemas/leave.schema.ts"
import type { ILeaveBalanceService } from "@/types/leave.types.ts"
import { AppError } from "@/utils/error.util.ts"

import type { NextFunction, Request, Response } from "express"

/**
 * HTTP controller for leave policy settings, employee leave balances, and adjustment ledger.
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

  private getCurrentYear(): number {
    return new Date().getUTCFullYear()
  }

  async getMyBalance(req: IAuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.empId
      if (!userId) {
        throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
      }
      const { year } = leaveYearQuerySchema.parse(req.query)
      const data = await this.service.getEmployeeBalance(userId, year ?? this.getCurrentYear())
      res.status(HttpStatusCode.OK).json({ data })
    } catch (err) {
      next(err)
    }
  }

  async getPolicy(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await this.service.getEffectivePolicy()
      res.status(HttpStatusCode.OK).json({ data })
    } catch (err) {
      next(err)
    }
  }

  async updatePolicy(req: IAuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.empId
      if (!userId) {
        throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
      }
      const body = updateLeavePolicySchema.parse(req.body)
      const data = await this.service.updatePolicy(body, userId)
      res.status(HttpStatusCode.OK).json({ data })
    } catch (err) {
      next(err)
    }
  }

  async previewFormula(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = previewLeaveFormulaSchema.parse(req.body)
      const data = await this.service.previewFormula(body)
      res.status(HttpStatusCode.OK).json({ data })
    } catch (err) {
      next(err)
    }
  }

  async listBalances(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { year } = leaveYearQuerySchema.parse(req.query)
      const data = await this.service.listCompanyBalances(year ?? this.getCurrentYear())
      res.status(HttpStatusCode.OK).json({ data })
    } catch (err) {
      next(err)
    }
  }

  async getEmployeeBalance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const employeeId = req.params.employeeId as string
      const { year } = leaveYearQuerySchema.parse(req.query)
      const data = await this.service.getEmployeeBalance(employeeId, year ?? this.getCurrentYear())
      res.status(HttpStatusCode.OK).json({ data })
    } catch (err) {
      next(err)
    }
  }

  async createAdjustment(req: IAuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.empId
      if (!userId) {
        throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
      }
      const employeeId = req.params.employeeId as string
      const body = createLeaveAdjustmentSchema.parse(req.body)
      const data = await this.service.createAdjustment(employeeId, body, userId)
      res.status(HttpStatusCode.CREATED).json({ data })
    } catch (err) {
      next(err)
    }
  }
}
