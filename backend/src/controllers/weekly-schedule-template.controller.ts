import { ErrorCode } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  applyWeeklyScheduleTemplateSchema,
  createWeeklyScheduleTemplateSchema,
  updateWeeklyScheduleTemplateSchema,
} from "@/schemas/weekly-schedule-template.schema.ts"
import { IApiResponse } from "@/types"
import type { IShiftScheduleWithTemplate } from "@/types/shift-schedule.types.ts"
import {
  IWeeklyScheduleTemplateService,
  IWeeklyScheduleTemplateWithWeeks,
} from "@/types/weekly-schedule-template.types.ts"

import { Request, Response } from "express"

/**
 * Controller for weekly schedule template CRUD and apply operations.
 */
export class WeeklyScheduleTemplateController {
  constructor(private readonly service: IWeeklyScheduleTemplateService) {}

  list = async (_req: Request, res: Response<IApiResponse<IWeeklyScheduleTemplateWithWeeks[]>>) => {
    const templates = await this.service.listTemplates()
    res.status(HttpStatusCode.OK).json({ data: templates, error: null })
  }

  getOne = async (req: Request, res: Response<IApiResponse<IWeeklyScheduleTemplateWithWeeks>>) => {
    const template = await this.service.getTemplate(String(req.params.id))
    res.status(HttpStatusCode.OK).json({ data: template, error: null })
  }

  create = async (
    req: IAuthRequest,
    res: Response<IApiResponse<IWeeklyScheduleTemplateWithWeeks>>,
  ) => {
    const reqData = createWeeklyScheduleTemplateSchema.parse(req.body)
    const template = await this.service.createTemplate({
      ...reqData,
      createdById: req.user?.empId || "system",
    })
    res.status(HttpStatusCode.CREATED).json({ data: template, error: null })
  }

  update = async (req: Request, res: Response<IApiResponse<IWeeklyScheduleTemplateWithWeeks>>) => {
    const data = updateWeeklyScheduleTemplateSchema.parse(req.body)
    const template = await this.service.updateTemplate(String(req.params.id), data)
    res.status(HttpStatusCode.OK).json({ data: template, error: null })
  }

  delete = async (req: Request, res: Response<IApiResponse<null>>) => {
    await this.service.deleteTemplate(String(req.params.id))
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }

  apply = async (req: IAuthRequest, res: Response<IApiResponse<IShiftScheduleWithTemplate[]>>) => {
    const reqData = applyWeeklyScheduleTemplateSchema.parse(req.body)
    const schedules = await this.service.applyTemplate({
      templateId: String(req.params.id),
      ...reqData,
      createdById: req.user?.empId || "system",
    })
    res.status(HttpStatusCode.CREATED).json({ data: schedules, error: null })
  }
}
