import { PASSWORD_RESET_STATUS } from "@/configs/auth/auth.config.ts"
import { APPLICATION_STATUS } from "@/configs/entities/attendance.config.ts"
import { APPROVAL_CATEGORY } from "@/configs/rules/approval.config.ts"
import { ApprovalService } from "@/services/approval/approval.service.ts"
import { ApprovalStrategyFactory } from "@/services/approval/approval.strategy.ts"
import type { IApprovalRepository } from "@/types/approval.types.ts"
import type { IApplicationRepository } from "@/types/attendance.types.ts"
import { AppError } from "@/utils/error.util.ts"

jest.mock("@/services/application-notification.service.ts", () => ({
  notifyApplicationDecision: jest.fn(),
}))

jest.mock("@/services/approval/approval.strategy.ts", () => ({
  ApprovalStrategyFactory: {
    getStrategyForEmployee: jest.fn(),
  },
}))

jest.mock("@/utils/hash.util.ts", () => ({
  HashUtil: {
    hash: jest.fn().mockResolvedValue("hashed-temp-password"),
  },
}))

function createMockAppRepo(): jest.Mocked<Pick<IApplicationRepository, "approve" | "reject">> {
  return {
    approve: jest.fn(),
    reject: jest.fn(),
  }
}

function createMockApprovalRepo(): jest.Mocked<IApprovalRepository> {
  return {
    employeeExists: jest.fn().mockResolvedValue(true),
    findPendingApplications: jest.fn().mockResolvedValue([]),
    findPendingPasswordResets: jest.fn().mockResolvedValue([]),
    findApplicationById: jest.fn().mockResolvedValue(null),
    findPasswordResetById: jest.fn().mockResolvedValue(null),
    updatePasswordResetDecision: jest.fn().mockResolvedValue({ id: "reset-1" }),
    updateEmployeePasswordHash: jest.fn().mockResolvedValue(undefined),
  }
}

describe("ApprovalService", () => {
  let appRepo: jest.Mocked<Pick<IApplicationRepository, "approve" | "reject">>
  let approvalRepo: jest.Mocked<IApprovalRepository>
  let service: ApprovalService

  beforeEach(() => {
    jest.clearAllMocks()
    appRepo = createMockAppRepo()
    approvalRepo = createMockApprovalRepo()
    service = new ApprovalService(appRepo as unknown as IApplicationRepository, approvalRepo)
    jest.mocked(ApprovalStrategyFactory.getStrategyForEmployee).mockResolvedValue({
      canApprove: jest.fn().mockResolvedValue(true),
    })
  })

  it("should_approve_application_via_registered_strategy", async () => {
    approvalRepo.findApplicationById.mockResolvedValue({
      id: "app-1",
      employeeId: "emp-2",
      type: "LEAVE",
      status: APPLICATION_STATUS.PENDING,
      startDate: new Date("2026-12-01"),
      endDate: new Date("2026-12-02"),
    })
    appRepo.approve.mockResolvedValue({ id: "app-1", status: APPLICATION_STATUS.APPROVED } as never)

    const result = await service.processApproval({
      id: "app-1",
      category: APPROVAL_CATEGORY.APPLICATION,
      status: APPLICATION_STATUS.APPROVED,
      processorId: "mgr-1",
    })

    expect(result).toEqual({ id: "app-1", status: APPLICATION_STATUS.APPROVED })
    expect(appRepo.approve).toHaveBeenCalledWith("app-1", "mgr-1")
  })

  it("should_approve_password_reset_and_generate_10_char_temp_password", async () => {
    approvalRepo.findPasswordResetById.mockResolvedValue({
      id: "reset-1",
      employeeId: "emp-2",
      status: PASSWORD_RESET_STATUS.PENDING,
    })

    const result = (await service.processApproval({
      id: "reset-1",
      category: APPROVAL_CATEGORY.PASSWORD_RESET,
      status: APPLICATION_STATUS.APPROVED,
      processorId: "admin-1",
    })) as { id: string; tempPassword?: string }

    expect(result.id).toBe("reset-1")
    expect(result.tempPassword).toHaveLength(10)
    expect(approvalRepo.updateEmployeePasswordHash).toHaveBeenCalledWith(
      "emp-2",
      "hashed-temp-password",
    )
  })

  it("should_throw_not_found_when_processor_does_not_exist", async () => {
    approvalRepo.employeeExists.mockResolvedValue(false)

    await expect(
      service.processApproval({
        id: "app-1",
        category: APPROVAL_CATEGORY.APPLICATION,
        status: APPLICATION_STATUS.APPROVED,
        processorId: "missing-mgr",
      }),
    ).rejects.toThrow(AppError)
  })
})
