import { ErrorCode, ErrorLayer, ErrorMessage } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode, RESPONSE_STATUS } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  changePasswordSchema,
  updatePersonalEmployeeLinkSchema,
  updateProfileSchema,
} from "@/schemas/profile.schema.ts"
import type { IProfileService } from "@/types/profile.types.ts"
import { AppError } from "@/utils/error.util.ts"

import { Response } from "express"

/** Message returned when avatar upload is invoked without an attached image file. */
const MISSING_AVATAR_FILE_MESSAGE = "No image file provided. Use field name: avatar"
/** Message returned when an authenticated user successfully updates their password. */
const CREDENTIAL_UPDATED_MESSAGE = "Thay đổi mật khẩu thành công"

/**
 * Handles HTTP requests for authenticated user profile management.
 * Delegates all business rules to `IProfileService` and lets `globalErrorHandler` translate errors.
 *
 * @layer Controller
 */
export class ProfileController {
  constructor(private readonly service: IProfileService) {}

  /**
   * Returns the authenticated user's profile (`GET /api/profile/me`).
   *
   * @param req - Authenticated Express request.
   * @param res - Express response returning the profile DTO.
   * @throws {AppError} When `req.user` is missing (`401`).
   */
  getMyProfile = async (req: IAuthRequest, res: Response) => {
    const empId = this.requireAuthenticatedEmployeeId(req)
    const profile = await this.service.getMyProfile(empId)

    return res.status(HttpStatusCode.OK).json({
      status: RESPONSE_STATUS.SUCCESS,
      data: profile,
    })
  }

  /**
   * Updates editable fields on the authenticated user's profile (`PATCH /api/profile/me`).
   *
   * @param req - Authenticated Express request containing validated profile fields.
   * @param res - Express response returning the updated profile DTO.
   * @throws {AppError} When unauthenticated (`401`).
   */
  updateMyProfile = async (req: IAuthRequest, res: Response) => {
    const empId = this.requireAuthenticatedEmployeeId(req)
    const validatedData = updateProfileSchema.parse(req.body)
    const profile = await this.service.updateMyProfile(empId, validatedData)

    return res.status(HttpStatusCode.OK).json({
      status: RESPONSE_STATUS.SUCCESS,
      data: profile,
    })
  }

  /**
   * Uploads and replaces the authenticated user's avatar image (`POST /api/profile/me/avatar`).
   *
   * @param req - Authenticated Express request with `multer` file attached at `req.file`.
   * @param res - Express response returning the updated profile DTO.
   * @throws {AppError} When unauthenticated (`401`) or no file is attached (`400`).
   */
  uploadAvatar = async (req: IAuthRequest, res: Response) => {
    const empId = this.requireAuthenticatedEmployeeId(req)
    const file = req.file

    if (!file) {
      throw new AppError(
        MISSING_AVATAR_FILE_MESSAGE,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.CONTROLLER,
        ErrorCode.VALIDATION_ERROR,
      )
    }

    const profile = await this.service.uploadAvatar(empId, file.buffer, file.mimetype)

    return res.status(HttpStatusCode.OK).json({
      status: RESPONSE_STATUS.SUCCESS,
      data: profile,
    })
  }

  /**
   * Changes the authenticated user's password (`POST /api/profile/me/change-password`).
   *
   * @param req - Authenticated Express request containing `oldPassword` and `newPassword`.
   * @param res - Express response confirming password change.
   * @throws {AppError} When unauthenticated (`401`) or credentials fail service validation.
   */
  changePassword = async (req: IAuthRequest, res: Response) => {
    const empId = this.requireAuthenticatedEmployeeId(req)
    const validatedData = changePasswordSchema.parse(req.body)

    await this.service.changePassword(empId, validatedData.oldPassword, validatedData.newPassword)

    return res.status(HttpStatusCode.OK).json({
      status: RESPONSE_STATUS.SUCCESS,
      message: CREDENTIAL_UPDATED_MESSAGE,
    })
  }

  /**
   * Updates the personal employee link on the authenticated user's profile.
   *
   * @param req - Authenticated Express request containing personal employee link payload.
   * @param res - Express response returning the updated profile DTO.
   * @throws {AppError} When unauthenticated (`401`).
   */
  updatePersonalEmployeeLink = async (req: IAuthRequest, res: Response) => {
    const empId = this.requireAuthenticatedEmployeeId(req)
    const validatedData = updatePersonalEmployeeLinkSchema.parse(req.body)
    const profile = await this.service.updatePersonalEmployeeLink(empId, validatedData)

    return res.status(HttpStatusCode.OK).json({
      status: RESPONSE_STATUS.SUCCESS,
      data: profile,
    })
  }

  /**
   * Extracts the authenticated employee ID or throws a standardized `401` `AppError`.
   *
   * @param req - Incoming Express request populated by `authenticate` middleware.
   * @returns Authenticated employee CUID.
   * @throws {AppError} When `req.user` is absent (`401`).
   */
  private requireAuthenticatedEmployeeId(req: IAuthRequest): string {
    if (!req.user?.empId) {
      throw new AppError(
        ErrorMessage.UNAUTHORIZED,
        HttpStatusCode.UNAUTHORIZED,
        ErrorLayer.CONTROLLER,
        ErrorCode.UNAUTHORIZED,
      )
    }
    return req.user.empId
  }
}
