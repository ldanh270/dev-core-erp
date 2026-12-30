import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { createProjectRoleSchema, updateProjectRoleSchema } from "@/schemas/project-role.schema.ts"
import { IApiResponse, IProjectRole, IProjectRoleService } from "@/types"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { NotFoundError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * HTTP controller for project-scoped custom member role CRUD endpoints.
 *
 * @layer Controller
 */
export class ProjectRoleController {
  constructor(private readonly service: IProjectRoleService) {}

  /** Lists all custom roles configured for `:projectId`. */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IProjectRole[]>>) => {
    requireAuthenticatedEmployeeId(req)
    const { projectId } = req.params as { projectId: string }
    const result = await this.service.list(projectId)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Creates a new custom member role within `:projectId`. */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IProjectRole>>) => {
    requireAuthenticatedEmployeeId(req)
    const { projectId } = req.params as { projectId: string }
    const data = createProjectRoleSchema.parse(req.body)
    const result = await this.service.create(projectId, data)
    res.status(HttpStatusCode.CREATED).json({ data: result, error: null })
  }

  /** Updates an existing project role or throws `NotFoundError` when absent. */
  update = async (req: IAuthRequest, res: Response<IApiResponse<IProjectRole>>) => {
    requireAuthenticatedEmployeeId(req)
    const { projectId, id } = req.params as { projectId: string; id: string }
    const data = updateProjectRoleSchema.parse(req.body)
    const result = await this.service.update(projectId, id, data)
    if (!result) {
      throw new NotFoundError("Vai trò không tồn tại")
    }
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Deletes a custom project role and responds with `204 No Content`. */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<void>>) => {
    requireAuthenticatedEmployeeId(req)
    const { projectId, id } = req.params as { projectId: string; id: string }
    await this.service.delete(projectId, id)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }
}
