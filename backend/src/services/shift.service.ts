import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  ICreateWorkingShiftDTO,
  IShiftService,
  IUpdateWorkingShiftDTO,
  IWorkingShiftRepository,
} from "@/types/shift.types.ts"
import { handleDbUniqueError } from "@/utils/db-error.util.ts"
import { AppError } from "@/utils/error.util.ts"

/**
 * Service for managing working shift definitions.
 */
export class ShiftService implements IShiftService {
  /**
   * Creates a new ShiftService instance.
   * @param shiftRepo - The working shift repository implementation.
   */
  constructor(private readonly shiftRepo: IWorkingShiftRepository) {}

  /**
   * Creates a new working shift definition.
   * @param data - The shift creation data.
   * @returns The created working shift.
   * @throws {AppError} If a shift with the same name already exists.
   */
  async createShift(data: ICreateWorkingShiftDTO): ReturnType<IShiftService["createShift"]> {
    try {
      return await this.shiftRepo.create(data)
    } catch (error: unknown) {
      handleDbUniqueError(
        error,
        ErrorLayer.SERVICE,
        { name: "Shift name" },
        "Shift name already exists",
      )
    }
  }

  /**
   * Updates an existing working shift definition.
   * @param id - The shift ID.
   * @param data - The updated shift data.
   * @returns The updated working shift.
   * @throws {AppError} If the shift is not found.
   */
  async updateShift(
    id: string,
    data: IUpdateWorkingShiftDTO,
  ): ReturnType<IShiftService["updateShift"]> {
    try {
      const shift = await this.shiftRepo.update(id, data)
      if (!shift) {
        throw new AppError("Shift not found", HttpStatusCode.NOT_FOUND, ErrorLayer.SERVICE)
      }
      return shift
    } catch (error: unknown) {
      handleDbUniqueError(
        error,
        ErrorLayer.SERVICE,
        { name: "Shift name" },
        "Shift name already exists",
      )
    }
  }

  /**
   * Deletes a working shift definition by ID.
   * @param id - The shift ID.
   * @throws {AppError} If the shift is not found.
   */
  async deleteShift(id: string): Promise<void> {
    const shift = await this.shiftRepo.findById(id)
    if (!shift) {
      throw new AppError("Shift not found", HttpStatusCode.NOT_FOUND, ErrorLayer.SERVICE)
    }
    await this.shiftRepo.delete(id)
  }

  /**
   * Fetches a single working shift definition by ID.
   * @param id - The shift ID.
   * @returns The working shift data.
   * @throws {AppError} If the shift is not found.
   */
  async getShift(id: string): ReturnType<IShiftService["getShift"]> {
    const shift = await this.shiftRepo.findById(id)
    if (!shift) {
      throw new AppError("Shift not found", HttpStatusCode.NOT_FOUND, ErrorLayer.SERVICE)
    }
    return shift
  }

  /**
   * Lists all working shift definitions ordered from newest to oldest.
   */
  async listShifts(): ReturnType<IShiftService["listShifts"]> {
    return this.shiftRepo.listAll()
  }
}
