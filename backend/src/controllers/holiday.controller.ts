import { ErrorCode } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createHolidaySchema,
  listHolidayQuerySchema,
  updateHolidaySchema,
} from "@/schemas/attendance.schema.ts"
import { IApiResponse } from "@/types"
import { IHolidayCalendarDTO, IHolidayService } from "@/types/attendance.types.ts"

import { Request, Response } from "express"

/**
 * Controller for managing company and scoped holiday calendars.
 */
export class HolidayController {
  constructor(private service: IHolidayService) {}

  list = async (req: Request, res: Response<IApiResponse<IHolidayCalendarDTO[]>>) => {
    const query = listHolidayQuerySchema.parse(req.query)
    const holidays = await this.service.listHolidays(query)
    res.status(HttpStatusCode.OK).json({ data: holidays, error: null })
  }

  create = async (req: IAuthRequest, res: Response<IApiResponse<IHolidayCalendarDTO[]>>) => {
    const data = createHolidaySchema.parse(req.body)
    const createdById = req.user?.empId
    if (!createdById) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        data: null,
        error: { message: "Unauthorized", code: ErrorCode.UNAUTHORIZED },
      })
    }
    const holidays = await this.service.createHoliday(data, createdById)
    res.status(HttpStatusCode.CREATED).json({ data: holidays, error: null })
  }

  update = async (
    req: Request<{ id: string }>,
    res: Response<IApiResponse<IHolidayCalendarDTO>>,
  ) => {
    const data = updateHolidaySchema.parse(req.body)
    const holiday = await this.service.updateHoliday(req.params.id, data)
    res.status(HttpStatusCode.OK).json({ data: holiday, error: null })
  }

  delete = async (req: Request<{ id: string }>, res: Response<IApiResponse<null>>) => {
    await this.service.deleteHoliday(req.params.id)
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }

  checkHoliday = async (req: Request, res: Response<IApiResponse<boolean>>) => {
    const { date } = req.query
    const checkDate = date ? new Date(String(date)) : new Date()
    const isHoliday = await this.service.isHoliday(checkDate)
    res.status(HttpStatusCode.OK).json({ data: isHoliday, error: null })
  }
}
