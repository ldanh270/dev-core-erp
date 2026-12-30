import { ErrorCode } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { createWorkingShiftSchema, updateWorkingShiftSchema } from "@/schemas/shift.schema.ts"
import { IApiResponse } from "@/types"
import { IShiftService } from "@/types/shift.types.ts"

import { Request, Response } from "express"

/**
 * Controller for handling shift-related requests.
 */
export class ShiftController {
  /**
   * Creates a new ShiftController instance.
   * @param service - The shift service implementation.
   */
  constructor(private readonly service: IShiftService) {}

  /**
   * Creates a new working shift.
   * @param req - Request object with shift data in body.
   * @param res - API response with the created shift.
   */
  create = async (req: Request, res: Response<IApiResponse<unknown>>) => {
    const reqData = createWorkingShiftSchema.parse(req.body)
    const data = { ...reqData, createdById: (req as IAuthRequest).user?.empId || "system" }
    const shift = await this.service.createShift(data)
    res.status(HttpStatusCode.CREATED).json({ data: shift, error: null })
  }

  /**
   * Updates an existing working shift.
   * @param req - Request object with shift ID in params and updated data in body.
   * @param res - API response with the updated shift.
   */
  update = async (req: Request, res: Response<IApiResponse<unknown>>) => {
    const data = updateWorkingShiftSchema.parse(req.body)
    const shift = await this.service.updateShift(String(req.params.id), data)
    res.status(HttpStatusCode.OK).json({ data: shift, error: null })
  }

  /**
   * Deletes a working shift.
   * @param req - Request object with shift ID in params.
   * @param res - API response with null data.
   */
  delete = async (req: Request, res: Response<IApiResponse<null>>) => {
    await this.service.deleteShift(String(req.params.id))
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }

  /**
   * Gets a single working shift by ID.
   * @param req - Request object with shift ID in params.
   * @param res - API response with the shift data.
   */
  getOne = async (req: Request, res: Response<IApiResponse<unknown>>) => {
    const shift = await this.service.getShift(String(req.params.id))
    res.status(HttpStatusCode.OK).json({ data: shift, error: null })
  }

  /**
   * Lists all working shifts.
   * @param req - Request object.
   * @param res - API response with a list of shifts.
   */
  list = async (req: Request, res: Response<IApiResponse<unknown>>) => {
    const shifts = await this.service.listShifts()
    res.status(HttpStatusCode.OK).json({ data: shifts, error: null })
  }
}
