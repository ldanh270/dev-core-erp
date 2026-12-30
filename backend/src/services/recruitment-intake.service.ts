import { POSTING_STATUS, REQUISITION_STATUS } from "@/configs/entities/recruitment.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { jobPostingRepository } from "@/repositories/job-posting.repository.ts"
import { jobRequisitionRepository } from "@/repositories/job-requisition.repository.ts"
import { recruitmentIntakeRepository } from "@/repositories/recruitment-intake.repository.ts"
import type { ImportRecruitmentIntakeInput } from "@/schemas/recruitment.schema.ts"
import type { IConnectorImportInput } from "@/types/recruitment-connector.types.ts"
import { AppError } from "@/utils/error.util.ts"

/**
 * Business service validating and importing candidate batches from manual intake sheets
 * or external recruitment connectors into open, approved job postings.
 *
 * @layer Service
 */
export class RecruitmentIntakeService {
  constructor(
    private readonly requisitionRepo = jobRequisitionRepository,
    private readonly postingRepo = jobPostingRepository,
    private readonly intakeRepo = recruitmentIntakeRepository,
  ) {}

  /**
   * Validates requisition/posting eligibility and imports a manual candidate intake batch.
   *
   * @param input - Validated intake batch payload targeting a requisition and open posting.
   * @returns Batch import summary (`applicationsCreated`, `skipped`, `failed`, `errors`).
   * @throws {AppError} When requisition/posting is missing, closed, unapproved, or mismatched.
   */
  async import(input: ImportRecruitmentIntakeInput) {
    return this.importInternal(input)
  }

  /**
   * Imports candidate rows fetched from an external recruitment channel connector (e.g. Google Forms).
   *
   * @param input - Connector-normalized candidate rows and connector-level parse errors.
   * @returns Batch import summary including persisted applications and failed rows.
   * @throws {AppError} When requisition/posting state checks fail.
   */
  async importConnector(input: IConnectorImportInput) {
    return this.importInternal(input)
  }

  /** Validates requisition approval, posting ownership/source/open state, and delegates batch persistence. */
  private async importInternal(input: ImportRecruitmentIntakeInput | IConnectorImportInput) {
    const req = await this.requisitionRepo.findById(input.requisitionId)
    if (!req) {
      throw new AppError(
        "Không tìm thấy yêu cầu tuyển dụng",
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (req.status !== REQUISITION_STATUS.APPROVED) {
      throw new AppError(
        "Chỉ được tiếp nhận ứng viên cho yêu cầu đã duyệt",
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    const posting = await this.postingRepo.findById(input.postingId)
    if (!posting) {
      throw new AppError(
        "Không tìm thấy bài đăng tuyển",
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (posting.requisitionId !== input.requisitionId) {
      throw new AppError(
        "Bài đăng không thuộc Yêu cầu tuyển dụng đã chọn",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "POSTING_REQUISITION_MISMATCH",
      )
    }
    if (posting.source !== input.source) {
      throw new AppError(
        "Nguồn ứng viên không khớp bài đăng",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }
    if (posting.status !== POSTING_STATUS.OPEN) {
      throw new AppError("Bài đăng tuyển chưa được mở", HttpStatusCode.CONFLICT, ErrorLayer.SERVICE)
    }

    return this.intakeRepo.importCandidateBatch(input, posting.sourceCode)
  }
}

export const recruitmentIntakeService = new RecruitmentIntakeService()
