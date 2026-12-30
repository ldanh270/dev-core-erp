import { RequestCategory } from "@/configs/rules/approval.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { processApprovalSchema } from "@/schemas/approval.schema.ts"
import { IApiResponse } from "@/types"
import { IApprovalService } from "@/types/approval.types.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import { Response } from "express"

/**
 * HTTP controller for listing and deciding pending cross-category approval items.
 *
 * @layer Controller
 */
export class ApprovalController {
  constructor(private readonly service: IApprovalService) {}

  /**
   * Lists all pending approvals that the authenticated user is authorized to review.
   *
   * @param req - Authenticated request populated with caller employee ID.
   * @param res - Express response returning `{ data: IApprovalItem[], error: null }`.
   */
  listPending = async (req: IAuthRequest, res: Response<IApiResponse<unknown[]>>) => {
    const empId = requireAuthenticatedEmployeeId(req)
    const approvals = await this.service.getPendingApprovals(empId)

    res.status(HttpStatusCode.OK).json({
      data: approvals,
      error: null,
    })
  }

  /**
   * Approves or rejects a pending request belonging to `:category` and `:id`.
   *
   * @param req - Authenticated request carrying `:category`, `:id` params and `processApprovalSchema` body.
   * @param res - Express response returning the processed request result.
   */
  process = async (req: IAuthRequest, res: Response<IApiResponse<unknown>>) => {
    const empId = requireAuthenticatedEmployeeId(req)
    const { category, id } = req.params
    const parsedBody = processApprovalSchema.parse(req.body)

    const result = await this.service.processApproval({
      id: String(id),
      category: category as RequestCategory,
      status: parsedBody.status,
      processorId: empId,
      rejectReason: parsedBody.rejectReason,
    })

    res.status(HttpStatusCode.OK).json({
      data: result,
      error: null,
    })
  }
}
