import { DB_ERROR_CODES } from "@/configs/system/db.config.ts"
import { ErrorCode } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"

import { AppError } from "./error.util.ts"

/** Narrow structural shape of a Prisma/DB constraint error inspected at runtime. */
interface IDbConstraintErrorLike {
  code?: string | number
  meta?: {
    target?: unknown
    driverAdapterError?: {
      cause?: {
        constraint?: { fields?: unknown }
        originalMessage?: string
      }
    }
  }
}

/**
 * Extracts conflicting column names from a Prisma or driver-adapter unique constraint error.
 *
 * @param dbError - Narrowed constraint error object.
 * @param fieldMap - Allowed field-name mapping used as fallback search keys.
 * @returns List of database field names involved in the uniqueness violation.
 */
function extractUniqueFields(
  dbError: IDbConstraintErrorLike,
  fieldMap: Record<string, string>,
): string[] {
  if (Array.isArray(dbError.meta?.target)) {
    return dbError.meta.target.filter((entry): entry is string => typeof entry === "string")
  }

  const driverFields = dbError.meta?.driverAdapterError?.cause?.constraint?.fields
  if (Array.isArray(driverFields)) {
    return driverFields.filter((entry): entry is string => typeof entry === "string")
  }

  const msg = dbError.meta?.driverAdapterError?.cause?.originalMessage ?? ""
  const fallbackField = Object.keys(fieldMap).find((field) => msg.includes(field))
  return fallbackField ? [fallbackField] : []
}

/**
 * Translates database unique constraint errors (`P2002` / `11000`) into `409 Conflict` `AppError`
 * instances carrying stable `ErrorCode.CONFLICT`, rethrowing all non-matching errors unchanged.
 *
 * @param error - Unknown error caught from a persistence call.
 * @param layer - Calling architectural layer identifier (e.g. `ErrorLayer.SERVICE`).
 * @param fieldMap - Dictionary mapping DB column names to client-safe labels (e.g. `{ email: "Email" }`).
 * @param defaultMsg - Fallback conflict message when no specific field matches.
 * @throws {AppError} Always throws either a translated `409` `AppError` or rethrows the original error.
 */
export function handleDbUniqueError(
  error: unknown,
  layer: string,
  fieldMap: Record<string, string>,
  defaultMsg: string = "Resource already exists",
): never {
  if (error !== null && typeof error === "object") {
    const dbError = error as IDbConstraintErrorLike
    if (
      dbError.code !== undefined &&
      (DB_ERROR_CODES.UNIQUE_CONSTRAINT as readonly (string | number)[]).includes(dbError.code)
    ) {
      const fields = extractUniqueFields(dbError, fieldMap)
      if (fields.length > 0) {
        const dbField = fields[0]
        const fieldEntries = new Map(Object.entries(fieldMap))
        const matchedEntry = Array.from(fieldEntries.entries()).find(
          ([key]) =>
            key.toLowerCase() === dbField.toLowerCase() ||
            key.replace(/_/g, "").toLowerCase() === dbField.replace(/_/g, "").toLowerCase(),
        )

        if (matchedEntry) {
          throw new AppError(
            `${matchedEntry[1]} already exists`,
            HttpStatusCode.CONFLICT,
            layer,
            ErrorCode.CONFLICT,
          )
        }
      }

      throw new AppError(defaultMsg, HttpStatusCode.CONFLICT, layer, ErrorCode.CONFLICT)
    }
  }

  throw error
}
