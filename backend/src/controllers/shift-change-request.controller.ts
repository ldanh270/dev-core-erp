import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { submitShiftChangeRequestSchema } from "@/schemas/shift.schema.ts"
import { IApiResponse } from "@/types"
import { IShiftChangeRequestService } from "@/types/shift.types.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import { Response } from "express"

/**
 * HTTP controller for employee shift-change request submission and self-service history lookup.
 *
 * @layer Controller
 */
export class ShiftChangeRequestController {
  constructor(private readonly service: IShiftChangeRequestService) {}

  /** Submits a new shift-change request on behalf of the authenticated employee. */
  submit = async (req: IAuthRequest, res: Response<IApiResponse<unknown>>) => {
    const employeeId = requireAuthenticatedEmployeeId(req)
    const body = submitShiftChangeRequestSchema.parse(req.body)
    const result = await this.service.submitRequest({ ...body, employeeId })
    res.status(HttpStatusCode.CREATED).json({ data: result, error: null })
  }

  /** Lists shift-change requests previously submitted by the authenticated employee. */
  listMine = async (req: IAuthRequest, res: Response<IApiResponse<unknown[]>>) => {
    const employeeId = requireAuthenticatedEmployeeId(req)
    const requests = await this.service.getMyRequests(employeeId)
    res.status(HttpStatusCode.OK).json({ data: requests, error: null })
  }
}
