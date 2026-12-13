import { NextFunction, Request, Response } from "express"
import { ZodType } from "zod"

/**
 * Higher-order middleware factory for schema-based request validation using Zod.
 * Replaces `req[target]` with the parsed value and forwards validation errors to `next(error)`.
 *
 * @param schema - Zod schema defining the expected shape of the request target.
 * @param target - Express Request section to validate (`body`, `query`, or `params`). Defaults to `body`.
 * @returns Express middleware enforcing the schema before the controller executes.
 */
export const validate =
  (schema: ZodType, target: "body" | "query" | "params" = "body") =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = await schema.parseAsync(req[target])
      Object.defineProperty(req, target, {
        value: parsed,
        writable: true,
        configurable: true,
        enumerable: true,
      })
      next()
    } catch (error) {
      next(error)
    }
  }
