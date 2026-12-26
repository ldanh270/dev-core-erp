import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { LEAVE_MESSAGES } from "@/configs/messages/leave.message.ts"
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
import { authorizationService } from "@/services/authorization.service.ts"
import { subordinateResolver } from "@/services/subordinate-resolver.service.ts"
import type { ILeaveBalanceService } from "@/types/leave.types.ts"
import { AppError } from "@/utils/error.util.ts"
import { PERMISSION_SCOPE, resolvePermissionScope } from "@/utils/scope-resolver.util.ts"
import { getVnCurrentYear } from "@/utils/vn-time.util.ts"

import type { NextFunction, Request, Response } from "express"

/**
 * HTTP controller for leave policy settings, employee leave balances, and adjustment ledger.
 * Enforces `ALL` vs `SUBORDINATES` scope filtering on workforce balance endpoints.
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

  async getMyBalance(req: IAuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.empId
      if (!userId) {
        throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
      }
      const { year } = leaveYearQuerySchema.parse(req.query)
      const data = await this.service.getEmployeeBalance(userId, year ?? getVnCurrentYear())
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

  async listBalances(req: IAuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const callerId = req.user?.empId
      if (!callerId) {
        throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
      }

      const parsed = listLeaveBalancesQuerySchema.parse(req.query)
      const authContext = await authorizationService.getAuthorizationContext(callerId)
      const scope = resolvePermissionScope(authContext, PERMISSION_CODE.LEAVE_BALANCE_READ)

      let allowedEmployeeIds: string[] | undefined
      if (scope === PERMISSION_SCOPE.SUBORDINATES) {
        allowedEmployeeIds = await subordinateResolver.getSubordinateIds(callerId)
      }

      const targetYear = parsed.year ?? getVnCurrentYear()
      if (this.service.listCompanyBalancesPaginated) {
        const result = await this.service.listCompanyBalancesPaginated({
          year: targetYear,
          page: parsed.page,
          pageSize: parsed.pageSize,
          search: parsed.search,
          allowedEmployeeIds,
        })
        res.status(HttpStatusCode.OK).json({ data: result.data, meta: result.meta })
        return
      }

      const data = await this.service.listCompanyBalances(targetYear, {
        page: parsed.page,
        pageSize: parsed.pageSize,
        search: parsed.search,
        allowedEmployeeIds,
      })
      res.status(HttpStatusCode.OK).json({ data })
    } catch (err) {
      next(err)
    }
  }

  async getEmployeeBalance(req: IAuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const callerId = req.user?.empId
      if (!callerId) {
        throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
      }

      const employeeId = req.params.employeeId as string
      const authContext = await authorizationService.getAuthorizationContext(callerId)
      const scope = resolvePermissionScope(authContext, PERMISSION_CODE.LEAVE_BALANCE_READ)

      if (scope !== PERMISSION_SCOPE.ALL && employeeId !== callerId) {
        const isManaged =
          scope === PERMISSION_SCOPE.SUBORDINATES &&
          (await subordinateResolver.isSubordinate(callerId, employeeId))
        if (!isManaged) {
          throw new AppError(
            LEAVE_MESSAGES.ERRORS.SUBORDINATE_FORBIDDEN,
            HttpStatusCode.FORBIDDEN,
            ErrorLayer.CONTROLLER,
            "FORBIDDEN",
          )
        }
      }

      const { year } = leaveYearQuerySchema.parse(req.query)
      const data = await this.service.getEmployeeBalance(employeeId, year ?? getVnCurrentYear())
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
