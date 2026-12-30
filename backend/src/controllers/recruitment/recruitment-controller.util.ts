import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IApiResponse } from "@/types"

import type { Response } from "express"
import { z } from "zod"

/** Shared schema for creating a requisition or job-posting pipeline stage. */
export const createPipelineStageSchema = z.object({
  name: z.string().trim().min(1).max(100),
  color: z.string().max(32).optional(),
  isDefault: z.boolean().optional(),
  isCompleted: z.boolean().optional(),
})

/** Shared schema for partially updating a pipeline stage's metadata or flags. */
export const updatePipelineStageSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  color: z.string().max(32).optional(),
  isDefault: z.boolean().optional(),
  isCompleted: z.boolean().optional(),
})

/** Shared schema for reordering pipeline stages by ordered CUID list. */
export const reorderPipelineStagesSchema = z.object({
  stageIds: z.array(z.string().cuid()).min(1),
})

/** Shared schema for moving an application to a target pipeline stage. */
export const movePipelineApplicationSchema = z.object({
  applicationId: z.string().cuid(),
  pipelineStageId: z.string().cuid(),
})

/** Shared schema for validating the fallback stage query param on stage deletion. */
export const fallbackStageIdSchema = z.string().cuid()

/**
 * Validates an incoming request query or body payload against a Zod schema,
 * throwing the underlying `ZodError` for `globalErrorHandler` on failure.
 */
export function parseRecruitmentPayload<T>(schema: z.ZodSchema<T>, payload: unknown): T {
  const result = schema.safeParse(payload)
  if (!result.success) {
    throw result.error
  }
  return result.data
}

/**
 * Emits a standardized `{ data, error: null }` success envelope with the given HTTP status.
 */
export function sendRecruitmentSuccess<T>(
  res: Response,
  data: T,
  status: number = HttpStatusCode.OK,
): void {
  const response: IApiResponse<T> = { data, error: null }
  res.status(status).json(response)
}

/**
 * Emits a standardized `201 Created` `{ data, error: null }` response envelope.
 */
export function sendRecruitmentCreated<T>(res: Response, data: T): void {
  sendRecruitmentSuccess(res, data, HttpStatusCode.CREATED)
}
