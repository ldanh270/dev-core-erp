import { CUSTOM_QUERY_TYPE } from "@/configs/entities/project.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { IApiResponse } from "@/types"
import { CustomQueryType, ICustomQuery, ICustomQueryService } from "@/types/custom-query.types.ts"
import { UnauthorizedError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * Handles HTTP requests for saved custom view queries (Gantt/Kanban filters).
 * Delegates all error translation to `globalErrorHandler` without leaking internal 500 messages.
 *
 * @layer Controller
 */
export class CustomQueryController {
  constructor(private readonly service: ICustomQueryService) {}

  /**
   * Lists saved custom queries visible to the authenticated employee (`GET /api/custom-queries`).
   *
   * @param req - Authenticated Express request with optional `projectId` and `type` query params.
   * @param res - Express response returning saved custom queries.
   * @throws {UnauthorizedError} When `req.user` is missing (`401`).
   */
  list = async (req: IAuthRequest, res: Response<IApiResponse<ICustomQuery[]>>) => {
    const employeeId = this.requireEmployeeId(req)
    const projectId = (req.query.projectId as string) || null
    const type = (req.query.type as CustomQueryType) || CUSTOM_QUERY_TYPE.GANTT

    const queries = await this.service.getQueries(employeeId, projectId, type)
    res.status(HttpStatusCode.OK).json({ data: queries, error: null })
  }

  /**
   * Persists a new saved custom query (`POST /api/custom-queries`).
   *
   * @param req - Authenticated Express request carrying query metadata and filter payload.
   * @param res - Express response returning the created custom query.
   * @throws {UnauthorizedError} When `req.user` is missing (`401`).
   */
  create = async (req: IAuthRequest, res: Response<IApiResponse<ICustomQuery | null>>) => {
    const employeeId = this.requireEmployeeId(req)
    const { name, type, projectId, queryData } = req.body
    const newQuery = await this.service.saveQuery({ name, type, projectId, queryData }, employeeId)

    res.status(HttpStatusCode.CREATED).json({ data: newQuery, error: null })
  }

  /**
   * Deletes a saved custom query owned by the authenticated employee (`DELETE /api/custom-queries/:id`).
   *
   * @param req - Authenticated Express request containing the query `:id` path parameter.
   * @param res - Express response returning deletion confirmation.
   * @throws {UnauthorizedError} When `req.user` is missing (`401`).
   */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<boolean>>) => {
    const employeeId = this.requireEmployeeId(req)
    const id = String(req.params.id)
    const success = await this.service.deleteQuery(id, employeeId)

    res.status(HttpStatusCode.OK).json({ data: success, error: null })
  }

  /** Returns the authenticated employee CUID or throws `401 UnauthorizedError`. */
  private requireEmployeeId(req: IAuthRequest): string {
    if (!req.user?.empId) {
      throw new UnauthorizedError("Chưa đăng nhập")
    }
    return req.user.empId
  }
}
