import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { ListAuditQuerySchemaType } from "@/schemas/audit.schema.ts"
import {
  IApiResponse,
  IAuditService,
  IAuthorizationAuditLog,
  IPaginatedAuditLogsDto,
} from "@/types"

import { Response } from "express"

/**
 * Controller class for audit logging resources.
 */
export class AuditController {
  constructor(private readonly service: IAuditService) {}

  /**
   * GET /api/audit
   * Lists all audit logs.
   */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IPaginatedAuditLogsDto>>) => {
    const query = req.query as unknown as ListAuditQuerySchemaType
    const paginated = await this.service.listLogs(query)
    res.status(HttpStatusCode.OK).json({ data: paginated, error: null })
  }

  /**
   * GET /api/audit/:id
   * Retrieves details of a specific audit log by ID.
   */
  getOne = async (req: IAuthRequest, res: Response<IApiResponse<IAuthorizationAuditLog>>) => {
    const log = await this.service.getLogById(String(req.params.id))
    res.status(HttpStatusCode.OK).json({ data: log, error: null })
  }

  /**
   * GET /api/employees/:id/audit
   * Lists audit logs targetting a specific employee.
   */
  listByEmployee = async (
    req: IAuthRequest,
    res: Response<IApiResponse<IPaginatedAuditLogsDto>>,
  ) => {
    const query = req.query as unknown as Omit<ListAuditQuerySchemaType, "targetEmployeeId">
    const employeeId = String(req.params.id)
    const paginated = await this.service.listLogsByEmployee(employeeId, query)
    res.status(HttpStatusCode.OK).json({ data: paginated, error: null })
  }

  /**
   * GET /api/roles/:id/audit
   * Lists audit logs targetting a specific role.
   */
  listByRole = async (req: IAuthRequest, res: Response<IApiResponse<IPaginatedAuditLogsDto>>) => {
    const query = req.query as unknown as Omit<ListAuditQuerySchemaType, "targetRoleId">
    const roleId = String(req.params.id)
    const paginated = await this.service.listLogsByRole(roleId, query)
    res.status(HttpStatusCode.OK).json({ data: paginated, error: null })
  }
}
