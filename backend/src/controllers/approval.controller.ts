import { RequestCategory } from "@/configs/rules/approval.config.ts"
import { ErrorCode, ErrorMessage } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { processApprovalSchema } from "@/schemas/approval.schema.ts"
import { IApiResponse } from "@/types"
import { IApprovalService } from "@/types/approval.types.ts"

import { Request, Response } from "express"

export class ApprovalController {
  constructor(private service: IApprovalService) {}

  /**
   * List all pending approvals that the current authenticated user can approve
   */
  listPending = async (req: IAuthRequest, res: Response<IApiResponse<unknown[]>>) => {
    if (!req.user) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        data: null,
        error: { message: ErrorMessage.UNAUTHORIZED, code: ErrorCode.UNAUTHORIZED },
      })
    }

    const { empId } = req.user
    const approvals = await this.service.getPendingApprovals(empId)

    res.status(HttpStatusCode.OK).json({
      data: approvals,
      error: null,
    })
  }

  /**
   * Process (approve or reject) a specific request
   */
  process = async (req: IAuthRequest, res: Response<IApiResponse<unknown>>) => {
    if (!req.user) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        data: null,
        error: { message: ErrorMessage.UNAUTHORIZED, code: ErrorCode.UNAUTHORIZED },
      })
    }

    const { empId } = req.user
    const { category, id } = req.params

    // Validate query / params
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
