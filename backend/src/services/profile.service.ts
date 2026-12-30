import { EMPLOYEE_STATUS } from "@/configs/entities/employee.config.ts"
import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { assertCloudinaryConfigured, cloudinary } from "@/configs/system/cloudinary.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { UPLOAD_CONFIG } from "@/configs/system/upload.config.ts"
import { authorizationService } from "@/services/authorization.service.ts"
import type {
  IProfileDto,
  IProfileEmployeeDocument,
  IProfileRepository,
  IProfileService,
  IUpdatePersonalEmployeeLinkDto,
  IUpdateProfileDto,
} from "@/types/profile.types.ts"
import { CloudinaryUtil } from "@/utils/cloudinary.util.ts"
import { AppError } from "@/utils/error.util.ts"
import { HashUtil } from "@/utils/hash.util.ts"
import { logger } from "@/utils/logger.util.ts"

const LAYER_NAME = ErrorLayer.SERVICE

/**
 * Maps a profile employee document into a clean ProfileDto response.
 *
 * @param emp - Employee document from repository
 * @returns Clean, structured profile DTO with resolved permissions
 */
async function toProfileDto(emp: IProfileEmployeeDocument): Promise<IProfileDto> {
  const authContext = await authorizationService.getAuthorizationContext(emp.id)
  const roles = Array.from(authContext.roles)
  const linked = emp.personalEmployee
  const isLinkedActive =
    linked && linked.deletedAt == null && linked.status === EMPLOYEE_STATUS.ACTIVE

  return {
    id: emp.id,
    employeeCode: emp.employeeCode ?? null,
    fullName: emp.fullName,
    username: emp.username,
    email: emp.email,
    phone: emp.phone ?? null,
    dateOfBirth: emp.dateOfBirth ? emp.dateOfBirth.toISOString().split("T")[0] : null,
    nationalId: emp.nationalId ?? null,
    address: emp.address ?? null,
    position: emp.position ?? null,
    positionId: emp.positionId ?? null,
    managerId: emp.managerId ?? null,
    roles,
    employeeType: emp.employeeType,
    workScheduleType: emp.workScheduleType, // drives PT nav/features on profile
    status: emp.status,
    startDate: emp.startDate ? emp.startDate.toISOString().split("T")[0] : null,
    avatar: {
      url: emp.avatarUrl ?? null,
      id: emp.avatarId ?? null,
    },
    personalEmployeeId: isLinkedActive ? emp.personalEmployeeId : null,
    personalEmployee: isLinkedActive
      ? { id: linked.id, fullName: linked.fullName, email: linked.email }
      : null,
    createdAt: emp.createdAt.toISOString(),
    updatedAt: emp.updatedAt.toISOString(),
  }
}

/**
 * Service managing user profiles, personal details, avatar uploads, and credentials.
 */
export class ProfileService implements IProfileService {
  /**
   * Initializes profile service with repository dependency.
   *
   * @param repo - Profile data access repository
   */
  constructor(private readonly repo: IProfileRepository) {}

  /**
   * Retrieves the authenticated user's own profile.
   *
   * @param empId - Authenticated employee unique identifier
   * @returns Detailed employee profile DTO
   * @throws {AppError} When employee profile is not found
   */
  async getMyProfile(empId: string): Promise<IProfileDto> {
    const employee = await this.repo.findById(empId)

    if (!employee) {
      throw new AppError("Profile not found", HttpStatusCode.NOT_FOUND, LAYER_NAME)
    }

    return await toProfileDto(employee)
  }

  /**
   * Updates editable profile fields for the authenticated user.
   *
   * @param empId - Authenticated employee unique identifier
   * @param data - Updated profile payload
   * @returns Updated employee profile DTO
   * @throws {AppError} When employee profile is not found
   */
  async updateMyProfile(empId: string, data: IUpdateProfileDto): Promise<IProfileDto> {
    const updated = await this.repo.updateProfile(empId, data)

    if (!updated) {
      throw new AppError("Profile not found", HttpStatusCode.NOT_FOUND, LAYER_NAME)
    }

    return await toProfileDto(updated)
  }

  /**
   * Uploads a new avatar image to Cloudinary and saves the result to the employee record.
   *
   * @param empId - Authenticated employee unique identifier
   * @param fileBuffer - Raw binary image buffer
   * @param mimeType - File MIME type
   * @returns Updated employee profile DTO with new avatar URL
   * @throws {AppError} When Cloudinary is misconfigured or upload fails
   */
  async uploadAvatar(empId: string, fileBuffer: Buffer, _mimeType: string): Promise<IProfileDto> {
    // Check if Cloudinary is configured
    try {
      assertCloudinaryConfigured()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Cloudinary is not configured"
      throw new AppError(message, HttpStatusCode.BAD_REQUEST, LAYER_NAME)
    }

    // Fetch current profile to get old avatar id for cleanup
    const current = await this.repo.findById(empId)

    if (!current) {
      throw new AppError("Profile not found", HttpStatusCode.NOT_FOUND, LAYER_NAME)
    }

    // Delete old Cloudinary asset if it exists
    if (current.avatarId) {
      await cloudinary.uploader.destroy(current.avatarId).catch(() => {
        logger.warn(`[ProfileService] Could not delete old avatar: ${current.avatarId}`)
      })
    }

    // Upload new image
    const { url, id } = await CloudinaryUtil.uploadStream(fileBuffer, {
      folder: UPLOAD_CONFIG.CLOUDINARY_FOLDERS.AVATARS,
      resource_type: "image",
      public_id: `avatar_${Date.now()}_${empId}`,
      overwrite: true,
      format: "webp",
      transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face" }],
    })

    // Persist updated avatar reference
    const updated = await this.repo.updateAvatar(empId, { url, id })

    if (!updated) {
      throw new AppError("Failed to save avatar", HttpStatusCode.INTERNAL_SERVER_ERROR, LAYER_NAME)
    }

    return await toProfileDto(updated)
  }

  /**
   * Updates the password for the authenticated user after verifying the current password.
   *
   * @param empId - Authenticated employee unique identifier
   * @param oldPass - Current password to verify
   * @param newPass - New password to set
   * @returns Resolves when password successfully updated
   * @throws {AppError} When current password is wrong or profile is missing
   */
  async changePassword(empId: string, oldPass: string, newPass: string): Promise<void> {
    const employee = await this.repo.findAuthById(empId)

    if (!employee) {
      throw new AppError("Profile not found", HttpStatusCode.NOT_FOUND, LAYER_NAME)
    }

    // Verify current password
    const isMatch = await HashUtil.compare(oldPass, employee.passwordHash)
    if (!isMatch) {
      throw new AppError(
        "Mật khẩu hiện tại không chính xác",
        HttpStatusCode.BAD_REQUEST,
        LAYER_NAME,
        "INVALID_CURRENT_PASSWORD",
      )
    }

    // Hash and save new password via repository
    await this.repo.updatePassword(empId, await HashUtil.hash(newPass))
  }

  /**
   * Updates the linked personal attendance profile for an administrative account.
   *
   * @param empId - Managing administrator account ID
   * @param data - Target personal employee link ID
   * @returns Updated profile DTO
   * @throws {AppError} When caller lacks permissions or link target is invalid
   */
  async updatePersonalEmployeeLink(
    empId: string,
    data: IUpdatePersonalEmployeeLinkDto,
  ): Promise<IProfileDto> {
    const account = await this.repo.findById(empId)
    if (!account) {
      throw new AppError("Profile not found", HttpStatusCode.NOT_FOUND, LAYER_NAME)
    }

    const authContext = await authorizationService.getAuthorizationContext(empId)
    const canManagePersonalLink =
      authContext.permissions.has(PERMISSION_CODE.EMPLOYEE_PROFILE_UPDATE_ALL) ||
      authContext.permissions.has(PERMISSION_CODE.EMPLOYEE_UPDATE)

    if (!canManagePersonalLink) {
      throw new AppError(
        "Chỉ tài khoản quản trị mới được liên kết hồ sơ chấm công",
        HttpStatusCode.FORBIDDEN,
        LAYER_NAME,
      )
    }

    let personalEmployeeId = data.personalEmployeeId ?? null
    if (personalEmployeeId === empId) {
      personalEmployeeId = null
    }

    if (personalEmployeeId) {
      const linked = await this.repo.findById(personalEmployeeId)
      if (!linked || linked.status !== EMPLOYEE_STATUS.ACTIVE) {
        throw new AppError(
          "Hồ sơ nhân viên liên kết không hợp lệ",
          HttpStatusCode.BAD_REQUEST,
          LAYER_NAME,
        )
      }
    }

    const updated = await this.repo.updatePersonalEmployeeLink(empId, personalEmployeeId)
    if (!updated) {
      throw new AppError(
        "Không thể cập nhật liên kết hồ sơ chấm công",
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        LAYER_NAME,
      )
    }

    return await toProfileDto(updated)
  }
}
