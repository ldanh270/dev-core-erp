import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { APPROVAL_CATEGORY, RequestCategory } from "@/configs/rules/approval.config.ts"
import { authorizationService } from "@/services/authorization.service.ts"
import { subordinateResolver } from "@/services/subordinate-resolver.service.ts"
import { PERMISSION_SCOPE, resolvePermissionScope } from "@/utils/scope-resolver.util.ts"

/**
 * Policy contract determining whether a processor may approve a request of a given category.
 *
 * @pattern Strategy
 */
export interface IApprovalStrategy {
  /** Evaluates whether `processorId` is authorized to approve `applicantId`'s request. */
  canApprove(category: RequestCategory, applicantId: string, processorId: string): Promise<boolean>
}

/**
 * Global approval policy for Admin and General Manager roles.
 * Permits approving any request category except requests submitted by the processor themselves.
 *
 * @pattern Strategy
 * @layer Service
 */
export class AdminGMApprovalStrategy implements IApprovalStrategy {
  /**
   * Allows all categories for other employees while blocking self-approval.
   *
   * @param _category - Approval workflow category (all supported).
   * @param applicantId - CUID of the employee who submitted the request.
   * @param processorId - CUID of the reviewing approver.
   * @returns `true` when `applicantId !== processorId`.
   */
  async canApprove(
    _category: RequestCategory,
    applicantId: string,
    processorId: string,
  ): Promise<boolean> {
    return applicantId !== processorId
  }
}

/**
 * Organization-wide HR approval policy covering non-security workflows.
 * Permits approving applications and recruitment proposals for other employees, excluding password resets.
 *
 * @pattern Strategy
 * @layer Service
 */
export class HRApprovalStrategy implements IApprovalStrategy {
  /**
   * Allows non-password-reset approvals for employees other than the reviewer.
   *
   * @param category - Approval workflow category being evaluated.
   * @param applicantId - CUID of the employee who submitted the request.
   * @param processorId - CUID of the reviewing HR approver.
   * @returns `true` when not self-approving and category is not `PASSWORD_RESET`.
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
 * Scoped approval policy for managers and team leaders.
 * Restricts approvals to `APPLICATION` items submitted by direct/indirect subordinates or led project members.
 *
 * @pattern Strategy
 * @layer Service
 */
export class TeamLeaderApprovalStrategy implements IApprovalStrategy {
  /**
   * Verifies `APPLICATION` category, non-self submission, and subordinate relationship.
   *
   * @param category - Approval workflow category being evaluated.
   * @param applicantId - CUID of the submitting employee.
   * @param processorId - CUID of the reviewing manager/team lead.
   * @returns `true` when `applicantId` is within `processorId`'s subordinate graph.
   */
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
 * Deny-all fallback policy returned for employees who hold no approval permissions.
 *
 * @pattern Strategy
 * @layer Service
 */
export class DefaultApprovalStrategy implements IApprovalStrategy {
  /**
   * Unconditionally denies approval requests.
   *
   * @returns Always `false`.
   */
  async canApprove(
    _category: RequestCategory,
    _applicantId: string,
    _processorId: string,
  ): Promise<boolean> {
    return false
  }
}

/**
 * Security-only approval policy for actors who hold `security.update` without application approval permissions.
 *
 * @pattern Strategy
 * @layer Service
 */
export class SecurityOnlyApprovalStrategy implements IApprovalStrategy {
  /**
   * Permits `PASSWORD_RESET` approvals for other employees only.
   *
   * @param category - Approval workflow category being evaluated.
   * @param applicantId - CUID of the employee requesting a password reset.
   * @param processorId - CUID of the security administrator.
   * @returns `true` when not self-approving and category is `PASSWORD_RESET`.
   */
  async canApprove(
    category: RequestCategory,
    applicantId: string,
    processorId: string,
  ): Promise<boolean> {
    return applicantId !== processorId && category === APPROVAL_CATEGORY.PASSWORD_RESET
  }
}

/**
 * Factory resolving the concrete `IApprovalStrategy` from a processor's RBAC authorization context.
 *
 * @pattern Factory
 * @layer Service
 */
export class ApprovalStrategyFactory {
  /**
   * Resolves the highest-privilege approval strategy matching `processorId`'s effective permissions.
   *
   * @param processorId - CUID of the employee inspecting or acting on approvals.
   * @returns Concrete `IApprovalStrategy` instance.
   */
  static async getStrategyForEmployee(processorId: string): Promise<IApprovalStrategy> {
    const authContext = await authorizationService.getAuthorizationContext(processorId)
    const approveScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_APPROVE)
    const canResetPassword = authContext.permissions.has(PERMISSION_CODE.SECURITY_UPDATE)

    if (approveScope === PERMISSION_SCOPE.ALL && canResetPassword) {
      return new AdminGMApprovalStrategy()
    }
    if (canResetPassword && approveScope === PERMISSION_SCOPE.NONE) {
      return new SecurityOnlyApprovalStrategy()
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
