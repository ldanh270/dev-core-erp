import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { APPROVAL_CATEGORY, RequestCategory } from "@/configs/rules/approval.config.ts"
import { authorizationService } from "@/services/authorization.service.ts"
import { subordinateResolver } from "@/services/subordinate-resolver.service.ts"
import { PERMISSION_SCOPE, resolvePermissionScope } from "@/utils/scope-resolver.util.ts"

export interface IApprovalStrategy {
  canApprove(category: RequestCategory, applicantId: string, processorId: string): Promise<boolean>
}

/**
 * Admin & General Manager: Approve all types of requests for everyone (except self).
 */
export class AdminGMApprovalStrategy implements IApprovalStrategy {
  /**
   * Performs operations for canApprove.
   */
  async canApprove(
    category: RequestCategory,
    applicantId: string,
    processorId: string,
  ): Promise<boolean> {
    if (applicantId === processorId) return false
    return true
  }
}

/**
 * HR Manager: Approve Application & Recruitment Proposals for everyone (except self).
 */
export class HRApprovalStrategy implements IApprovalStrategy {
  /**
   * Performs operations for canApprove.
   */
  async canApprove(
    category: RequestCategory,
    applicantId: string,
    processorId: string,
  ): Promise<boolean> {
    if (applicantId === processorId) return false
    return category !== APPROVAL_CATEGORY.PASSWORD_RESET
  }
}

/**
 * Subordinate Approver: Approve Application only, for direct/indirect reports and led project members.
 */
export class TeamLeaderApprovalStrategy implements IApprovalStrategy {
  async canApprove(
    category: RequestCategory,
    applicantId: string,
    processorId: string,
  ): Promise<boolean> {
    if (applicantId === processorId) return false
    if (category !== APPROVAL_CATEGORY.APPLICATION) return false

    return subordinateResolver.isSubordinate(processorId, applicantId)
  }
}

/**
 * Default fallback strategy (e.g. for regular employee trying to approve)
 */
export class DefaultApprovalStrategy implements IApprovalStrategy {
  /**
   * Performs operations for canApprove.
   */
  async canApprove(
    category: RequestCategory,
    applicantId: string,
    processorId: string,
  ): Promise<boolean> {
    return false
  }
}

/**
 * Factory class to resolve the correct strategy based on the processor's permissions.
 */
export class ApprovalStrategyFactory {
  /**
   * Performs operations for getStrategyForEmployee.
   */
  static async getStrategyForEmployee(processorId: string): Promise<IApprovalStrategy> {
    const authContext = await authorizationService.getAuthorizationContext(processorId)
    const approveScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_APPROVE)
    const canResetPassword = authContext.permissions.has(PERMISSION_CODE.SECURITY_UPDATE)

    if (approveScope === PERMISSION_SCOPE.ALL && canResetPassword) {
      return new AdminGMApprovalStrategy()
    }
    if (canResetPassword && approveScope === PERMISSION_SCOPE.NONE) {
      return {
        async canApprove(category, applicantId, actorId) {
          return applicantId !== actorId && category === APPROVAL_CATEGORY.PASSWORD_RESET
        },
      }
    }
    if (approveScope === PERMISSION_SCOPE.ALL) {
      return new HRApprovalStrategy()
    }
    if (approveScope === PERMISSION_SCOPE.SUBORDINATES || approveScope === PERMISSION_SCOPE.OWN) {
      return new TeamLeaderApprovalStrategy()
    }
    return new DefaultApprovalStrategy()
  }
}
