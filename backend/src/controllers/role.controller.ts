import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  CreateRoleSchemaType,
  ListRolesQuerySchemaType,
  UpdateRoleSchemaType,
} from "@/schemas/role.schema.ts"
import { IApiResponse, IAppRole, IPaginatedRolesDto, IRoleService } from "@/types"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { NotFoundError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * HTTP controller for RBAC `AppRole` CRUD endpoints.
 * Delegates validation/lockout rules to `IRoleService` and propagates `AppError` to `globalErrorHandler`.
 *
 * @layer Controller
 */
export class RoleController {
  constructor(private readonly service: IRoleService) {}

  /** Lists paginated roles matching optional search, active flag, and sort filters. */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IPaginatedRolesDto>>) => {
    const query = req.query as unknown as ListRolesQuerySchemaType
    const paginated = await this.service.listRoles(query)
    res.status(HttpStatusCode.OK).json({ data: paginated, error: null })
  }

  /** Fetches a single role by ID or throws `NotFoundError`. */
  getOne = async (req: IAuthRequest, res: Response<IApiResponse<IAppRole>>) => {
    const role = await this.service.getRole(String(req.params.id))
    if (!role) {
      throw new NotFoundError("Role not found")
    }
    res.status(HttpStatusCode.OK).json({ data: role, error: null })
  }

  /** Creates a new RBAC role attributed to the signed-in actor. */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IAppRole>>) => {
    const data = req.body as CreateRoleSchemaType
    const actorId = requireAuthenticatedEmployeeId(req)
    const role = await this.service.createRole({ ...data, actorId })
    res.status(HttpStatusCode.CREATED).json({ data: role, error: null })
  }

  /** Updates mutable metadata on an existing role or throws `NotFoundError`. */
  update = async (req: IAuthRequest, res: Response<IApiResponse<IAppRole>>) => {
    const data = req.body as UpdateRoleSchemaType
    const actorId = requireAuthenticatedEmployeeId(req)
    const role = await this.service.updateRole(String(req.params.id), { ...data, actorId })
    if (!role) {
      throw new NotFoundError("Role not found")
    }
    res.status(HttpStatusCode.OK).json({ data: role, error: null })
  }

  /** Soft-deletes a role or throws `NotFoundError` when missing. */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<boolean>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const success = await this.service.deleteRole(String(req.params.id), actorId)
    if (!success) {
      throw new NotFoundError("Role not found")
    }
    res.status(HttpStatusCode.OK).json({ data: true, error: null })
  }
}
