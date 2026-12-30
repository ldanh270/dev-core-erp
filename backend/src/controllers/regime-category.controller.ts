import { ErrorCode, ErrorLayer, ErrorMessage } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { IRegimeCategoryService } from "@/services/regime-category.service.ts"
import { IApiResponse } from "@/types"
import { AppError } from "@/utils/error.util.ts"

import { Request, Response } from "express"
import { z } from "zod"

/** Public API response shape for a regime category (decoupled from `@prisma/client`). */
interface IRegimeCategoryDto {
  id: string
  name: string
  maxLateMinutes: number
  maxEarlyMinutes: number
  isDefault: boolean
  createdById: string | null
  createdAt: Date
  updatedAt: Date
}

const createSchema = z.object({
  name: z.string().min(1).max(100),
  maxLateMinutes: z.number().int().min(0).max(480),
  maxEarlyMinutes: z.number().int().min(0).max(480),
})

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  maxLateMinutes: z.number().int().min(0).max(480).optional(),
  maxEarlyMinutes: z.number().int().min(0).max(480).optional(),
})

/** Returns the authenticated employee identifier or rejects the request. */
function getRequesterId(req: IAuthRequest): string {
  if (!req.user) {
    throw new AppError(
      ErrorMessage.UNAUTHORIZED,
      HttpStatusCode.UNAUTHORIZED,
      ErrorLayer.CONTROLLER,
      ErrorCode.UNAUTHORIZED,
    )
  }
  return req.user.empId
}

/**
 * Controller for CRUD operations on user-defined regime categories.
 */
export class RegimeCategoryController {
  constructor(private readonly service: IRegimeCategoryService) {}

  /** GET /regime-categories — list all (with lazy defaults seeding) */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IRegimeCategoryDto[]>>) => {
    const requesterId = getRequesterId(req)
    const items = await this.service.list(requesterId)
    res.status(HttpStatusCode.OK).json({ data: items, error: null })
  }

  /** POST /regime-categories — create new */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IRegimeCategoryDto | null>>) => {
    const body = createSchema.parse(req.body)
    const category = await this.service.create({
      ...body,
      createdById: getRequesterId(req),
    })
    res.status(HttpStatusCode.CREATED).json({ data: category, error: null })
  }

  /** PATCH /regime-categories/:id — update */
  update = async (
    req: IAuthRequest & Request<{ id: string }>,
    res: Response<IApiResponse<IRegimeCategoryDto>>,
  ) => {
    const body = updateSchema.parse(req.body)
    const category = await this.service.update(req.params.id, body, getRequesterId(req))
    res.status(HttpStatusCode.OK).json({ data: category, error: null })
  }

  /** DELETE /regime-categories/:id */
  delete = async (
    req: IAuthRequest & Request<{ id: string }>,
    res: Response<IApiResponse<null>>,
  ) => {
    await this.service.delete(req.params.id, getRequesterId(req))
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }
}
