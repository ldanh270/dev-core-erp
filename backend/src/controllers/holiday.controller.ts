import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createHolidaySchema,
  listHolidayQuerySchema,
  updateHolidaySchema,
} from "@/schemas/attendance.schema.ts"
import { IApiResponse } from "@/types"
import { IHolidayCalendarDTO, IHolidayService } from "@/types/attendance.types.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import { Request, Response } from "express"

/**
 * HTTP controller for managing company and scoped holiday calendar entries.
 *
 * @layer Controller
 */
export class HolidayController {
  constructor(private readonly service: IHolidayService) {}

  /** Lists holiday entries filtered by year or date range. */
  list = async (req: Request, res: Response<IApiResponse<IHolidayCalendarDTO[]>>) => {
    const query = listHolidayQuerySchema.parse(req.query)
    const holidays = await this.service.listHolidays(query)
    res.status(HttpStatusCode.OK).json({ data: holidays, error: null })
  }

  /** Creates one or more holiday calendar records across a date or range. */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IHolidayCalendarDTO[]>>) => {
    const data = createHolidaySchema.parse(req.body)
    const createdById = requireAuthenticatedEmployeeId(req)
    const holidays = await this.service.createHoliday(data, createdById)
    res.status(HttpStatusCode.CREATED).json({ data: holidays, error: null })
  }

  /** Updates mutable metadata on a holiday calendar entry by ID. */
  update = async (
    req: Request<{ id: string }>,
    res: Response<IApiResponse<IHolidayCalendarDTO>>,
  ) => {
    const data = updateHolidaySchema.parse(req.body)
    const holiday = await this.service.updateHoliday(req.params.id, data)
    res.status(HttpStatusCode.OK).json({ data: holiday, error: null })
  }

  /** Deletes a holiday calendar entry by ID. */
  delete = async (req: Request<{ id: string }>, res: Response<IApiResponse<null>>) => {
    await this.service.deleteHoliday(req.params.id)
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }

  /** Checks whether the requested ISO date (defaulting to today) falls on a company holiday. */
  checkHoliday = async (req: Request, res: Response<IApiResponse<boolean>>) => {
    const { date } = req.query
    const checkDate = date ? new Date(String(date)) : new Date()
    const isHoliday = await this.service.isHoliday(checkDate)
    res.status(HttpStatusCode.OK).json({ data: isHoliday, error: null })
  }
}
