import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  CreatePermissionSchemaType,
  ListPermissionsQuerySchemaType,
  UpdatePermissionSchemaType,
} from "@/schemas/permission.schema.ts"
import { IApiResponse, IPaginatedPermissionsDto, IPermission, IPermissionService } from "@/types"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { NotFoundError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * HTTP controller for RBAC Permission catalog CRUD endpoints.
 * Delegates business rules to `IPermissionService` and throws domain errors for `globalErrorHandler`.
 *
 * @layer Controller
 */
export class PermissionController {
  constructor(private readonly service: IPermissionService) {}

  /** Lists paginated permissions matching optional module, search, and active filters. */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IPaginatedPermissionsDto>>) => {
    const query = req.query as unknown as ListPermissionsQuerySchemaType
    const paginated = await this.service.listPermissions(query)
    res.status(HttpStatusCode.OK).json({ data: paginated, error: null })
  }

  /** Fetches a single permission record by ID or throws `NotFoundError`. */
  getOne = async (req: IAuthRequest, res: Response<IApiResponse<IPermission>>) => {
    const permission = await this.service.getPermission(String(req.params.id))
    if (!permission) {
      throw new NotFoundError("Permission not found")
    }
    res.status(HttpStatusCode.OK).json({ data: permission, error: null })
  }

  /** Creates a new permission catalog entry attributed to the signed-in actor. */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IPermission>>) => {
    const data = req.body as CreatePermissionSchemaType
    const actorId = requireAuthenticatedEmployeeId(req)
    const permission = await this.service.createPermission({ ...data, actorId })
    res.status(HttpStatusCode.CREATED).json({ data: permission, error: null })
  }

  /** Updates mutable metadata on an existing permission record or throws `NotFoundError`. */
  update = async (req: IAuthRequest, res: Response<IApiResponse<IPermission>>) => {
    const data = req.body as UpdatePermissionSchemaType
    const actorId = requireAuthenticatedEmployeeId(req)
    const permission = await this.service.updatePermission(String(req.params.id), {
      ...data,
      actorId,
    })
    if (!permission) {
      throw new NotFoundError("Permission not found")
    }
    res.status(HttpStatusCode.OK).json({ data: permission, error: null })
  }

  /** Soft-deletes a permission catalog entry or throws `NotFoundError` when missing. */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<boolean>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const success = await this.service.deletePermission(String(req.params.id), actorId)
    if (!success) {
      throw new NotFoundError("Permission not found")
    }
    res.status(HttpStatusCode.OK).json({ data: true, error: null })
  }
}
