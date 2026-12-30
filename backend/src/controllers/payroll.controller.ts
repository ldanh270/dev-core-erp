import { PAYROLL_STATUSES, PayrollStatusType } from "@/configs/entities/payroll.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  generatePayrollSchema,
  previewEligibleEmployeesSchema,
  recalculatePayrollSchema,
  rejectPayrollSchema,
  updateCellFormulaSchema,
  updateColumnFormulaSchema,
} from "@/schemas/payroll.schema.ts"
import { IAuthenticatedRequest } from "@/types/auth.types.ts"
import { IPayrollService } from "@/types/payroll.types.ts"

import { Request, Response } from "express"

/**
 * HTTP controller for payroll cycle generation, matrix formula overrides, approval workflow,
 * audit logs, and employee payslip access/feedback endpoints.
 *
 * @layer Controller
 */
export class PayrollController {
  constructor(private readonly service: IPayrollService) {
    this.previewEligibleEmployees = this.previewEligibleEmployees.bind(this)
    this.generatePayroll = this.generatePayroll.bind(this)
    this.getPayroll = this.getPayroll.bind(this)
    this.listPayrolls = this.listPayrolls.bind(this)
    this.updateColumnFormula = this.updateColumnFormula.bind(this)
    this.updateCellFormula = this.updateCellFormula.bind(this)
    this.recalculatePayroll = this.recalculatePayroll.bind(this)
    this.getAuditLogs = this.getAuditLogs.bind(this)
    this.submitPayroll = this.submitPayroll.bind(this)
    this.approvePayroll = this.approvePayroll.bind(this)
    this.rejectPayroll = this.rejectPayroll.bind(this)
    this.reopenPayroll = this.reopenPayroll.bind(this)
    this.markPayrollPaid = this.markPayrollPaid.bind(this)
    this.deletePayroll = this.deletePayroll.bind(this)
    this.getPayslip = this.getPayslip.bind(this)
    this.getMyPayslips = this.getMyPayslips.bind(this)
    this.submitMyPayslipFeedback = this.submitMyPayslipFeedback.bind(this)
    this.getEmployeePayslips = this.getEmployeePayslips.bind(this)
  }

  /**
   * Previews employees matched by the requested payroll period and scope before generating a payroll run.
   *
   * @param req - Express request carrying `previewEligibleEmployeesSchema` body.
   * @param res - Express response returning matched employees and eligibility warnings.
   */
  async previewEligibleEmployees(req: Request, res: Response) {
    const dto = previewEligibleEmployeesSchema.parse(req.body)
    const result = await this.service.previewEligibleEmployees(dto)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /**
   * Generates a new draft payroll run, snapshotting component items and computing all employee payslips.
   *
   * @param req - Authenticated request carrying `generatePayrollSchema` body.
   * @param res - Express response returning `201 Created` with the generated payroll matrix.
   */
  async generatePayroll(req: Request, res: Response) {
    const dto = generatePayrollSchema.parse(req.body)
    const actorId = (req as IAuthenticatedRequest).user.empId
    const payroll = await this.service.generatePayroll(dto, undefined, undefined, actorId)
    res.status(HttpStatusCode.CREATED).json({ data: payroll, error: null })
  }

  /**
   * Retrieves a payroll run by ID including its full header, column items, and employee matrix rows.
   *
   * @param req - Express request with `:id` path parameter.
   * @param res - Express response returning the payroll detail matrix.
   */
  async getPayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const payroll = await this.service.getPayrollById(id)
    res.status(HttpStatusCode.OK).json({ data: payroll, error: null })
  }

  /**
   * Lists payroll runs optionally filtered by lifecycle `status`, `year`, and `month`.
   *
   * @param req - Express request carrying optional list filter query parameters.
   * @param res - Express response returning matching payroll summaries.
   */
  async listPayrolls(req: Request, res: Response) {
    const { status, year, month } = req.query
    const normalizedStatus =
      typeof status === "string" && (PAYROLL_STATUSES as readonly string[]).includes(status)
        ? (status as PayrollStatusType)
        : undefined
    const payrolls = await this.service.listPayrolls({
      status: normalizedStatus,
      year: year ? Number(year) : undefined,
      month: month ? Number(month) : undefined,
    })
    res.status(HttpStatusCode.OK).json({ data: payrolls, error: null })
  }

  /**
   * Overrides a column-level formula across a draft payroll run and recalculates affected payslips.
   *
   * @param req - Authenticated request with `:id`, `:itemId` params and `updateColumnFormulaSchema` body.
   * @param res - Express response returning the recalculated payroll matrix.
   */
  async updateColumnFormula(req: Request, res: Response) {
    const payrollId = req.params.id as string
    const itemId = req.params.itemId as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const dto = updateColumnFormulaSchema.parse(req.body)
    const matrix = await this.service.updateColumnFormula(payrollId, itemId, dto, actorId)
    res.status(HttpStatusCode.OK).json({ data: matrix, error: null })
  }

  /**
   * Overrides a single employee cell's formula or amount in a draft payroll run with audit reason tracking.
   *
   * @param req - Authenticated request with `:id`, `:payslipId`, `:detailId` params and `updateCellFormulaSchema` body.
   * @param res - Express response returning the recalculated payroll matrix.
   */
  async updateCellFormula(req: Request, res: Response) {
    const payrollId = req.params.id as string
    const payslipId = req.params.payslipId as string
    const detailId = req.params.detailId as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const dto = updateCellFormulaSchema.parse(req.body)
    const matrix = await this.service.updateCellFormula(
      payrollId,
      payslipId,
      detailId,
      dto,
      actorId,
    )
    res.status(HttpStatusCode.OK).json({ data: matrix, error: null })
  }

  /**
   * Recalculates a draft payroll run using current attendance, adjustments, advances, and optional reset flags.
   *
   * @param req - Authenticated request with `:id` param and `recalculatePayrollSchema` body.
   * @param res - Express response returning the refreshed payroll matrix.
   */
  async recalculatePayroll(req: Request, res: Response) {
    const payrollId = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const dto = recalculatePayrollSchema.parse(req.body)
    const matrix = await this.service.recalculatePayroll(payrollId, dto, actorId)
    res.status(HttpStatusCode.OK).json({ data: matrix, error: null })
  }

  /**
   * Retrieves chronological audit log entries (overrides, recalculations, status transitions) for a payroll run.
   *
   * @param req - Express request with `:id` path parameter.
   * @param res - Express response returning audit log records.
   */
  async getAuditLogs(req: Request, res: Response) {
    const payrollId = req.params.id as string
    const logs = await this.service.getAuditLogs(payrollId)
    res.status(HttpStatusCode.OK).json({ data: logs, error: null })
  }

  /**
   * Submits a draft payroll run for approval, locking cell edits until approved or rejected.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning the updated payroll header.
   */
  async submitPayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const payroll = await this.service.submitPayroll(id, actorId)
    res.status(HttpStatusCode.OK).json({ data: payroll, error: null })
  }

  /**
   * Approves a submitted payroll run, locking advance offsets and triggering employee notifications.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning the approved payroll header.
   */
  async approvePayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const approverId = (req as IAuthenticatedRequest).user.empId
    const payroll = await this.service.approvePayroll(id, approverId)
    res.status(HttpStatusCode.OK).json({ data: payroll, error: null })
  }

  /**
   * Rejects a submitted payroll run back to draft/rejected state with an audit reason.
   *
   * @param req - Authenticated request with `:id` param and `rejectPayrollSchema` body.
   * @param res - Express response returning the rejected payroll header.
   */
  async rejectPayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const approverId = (req as IAuthenticatedRequest).user.empId
    const { reason } = rejectPayrollSchema.parse(req.body)
    const payroll = await this.service.rejectPayroll(id, approverId, reason)
    res.status(HttpStatusCode.OK).json({ data: payroll, error: null })
  }

  /**
   * Reopens a rejected or approved (unpaid) payroll run back to draft state for further edits.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning the reopened payroll header.
   */
  async reopenPayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const payroll = await this.service.reopenPayroll(id, actorId)
    res.status(HttpStatusCode.OK).json({ data: payroll, error: null })
  }

  /**
   * Transitions an approved payroll run to `PAID` and finalizes settlement timestamps.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning the paid payroll header.
   */
  async markPayrollPaid(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const payroll = await this.service.markPayrollPaid(id, actorId)
    res.status(HttpStatusCode.OK).json({ data: payroll, error: null })
  }

  /**
   * Soft-deletes a draft payroll run by ID and releases any pending advance reservations.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning `204 No Content`.
   */
  async deletePayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    await this.service.deletePayroll(id, actorId)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  /**
   * Fetches a single employee's detailed payslip breakdown for a specific payroll run.
   *
   * @param req - Express request with `:id` (payroll ID) and `:empId` path parameters.
   * @param res - Express response returning the payslip detail view.
   */
  async getPayslip(req: Request, res: Response) {
    const payrollId = req.params.id as string
    const empId = req.params.empId as string
    const payslip = await this.service.getPayslip(payrollId, empId)
    res.status(HttpStatusCode.OK).json({ data: payslip, error: null })
  }

  /**
   * Lists finalized payslips belonging to the currently authenticated employee.
   *
   * @param req - Authenticated request populated with session employee ID.
   * @param res - Express response returning the employee's payslip history.
   */
  async getMyPayslips(req: Request, res: Response) {
    const employeeId = (req as IAuthenticatedRequest).user.empId
    const payslips = await this.service.getMyPayslips(employeeId)
    res.status(HttpStatusCode.OK).json({ data: payslips, error: null })
  }

  /**
   * Submits an attendance/payslip discrepancy feedback request from the authenticated employee.
   *
   * @param req - Authenticated request with `:payslipId` param and feedback payload.
   * @param res - Express response returning `201 Created` with the created feedback/application record.
   */
  async submitMyPayslipFeedback(req: Request, res: Response) {
    const employeeId = (req as IAuthenticatedRequest).user.empId
    const payslipId = req.params.payslipId as string
    const feedback = await this.service.submitMyPayslipFeedback(employeeId, {
      payslipId,
      date: String(req.body.date ?? ""),
      reason: String(req.body.reason ?? ""),
      checkInAt: req.body.checkInAt ?? null,
      checkOutAt: req.body.checkOutAt ?? null,
    })
    res.status(HttpStatusCode.CREATED).json({ data: feedback, error: null })
  }

  /**
   * Lists payslip history for a target employee ID (HR/Payroll admin view).
   *
   * @param req - Express request with `:empId` path parameter.
   * @param res - Express response returning the target employee's payslips.
   */
  async getEmployeePayslips(req: Request, res: Response) {
    const employeeId = req.params.empId as string
    const payslips = await this.service.getMyPayslips(employeeId)
    res.status(HttpStatusCode.OK).json({ data: payslips, error: null })
  }
}
