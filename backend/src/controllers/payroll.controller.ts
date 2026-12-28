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

  async previewEligibleEmployees(req: Request, res: Response) {
    const dto = previewEligibleEmployeesSchema.parse(req.body)
    const result = await this.service.previewEligibleEmployees(dto)
    res.status(HttpStatusCode.OK).json({ data: result })
  }

  async generatePayroll(req: Request, res: Response) {
    const dto = generatePayrollSchema.parse(req.body)
    const actorId = (req as IAuthenticatedRequest).user.empId
    const payroll = await this.service.generatePayroll(dto, undefined, undefined, actorId)
    res.status(HttpStatusCode.CREATED).json({ data: payroll })
  }

  async getPayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const payroll = await this.service.getPayrollById(id)
    res.status(HttpStatusCode.OK).json({ data: payroll })
  }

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
    res.status(HttpStatusCode.OK).json({ data: payrolls })
  }

  async updateColumnFormula(req: Request, res: Response) {
    const payrollId = req.params.id as string
    const itemId = req.params.itemId as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const dto = updateColumnFormulaSchema.parse(req.body)
    const matrix = await this.service.updateColumnFormula(payrollId, itemId, dto, actorId)
    res.status(HttpStatusCode.OK).json({ data: matrix })
  }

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
    res.status(HttpStatusCode.OK).json({ data: matrix })
  }

  async recalculatePayroll(req: Request, res: Response) {
    const payrollId = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const dto = recalculatePayrollSchema.parse(req.body)
    const matrix = await this.service.recalculatePayroll(payrollId, dto, actorId)
    res.status(HttpStatusCode.OK).json({ data: matrix })
  }

  async getAuditLogs(req: Request, res: Response) {
    const payrollId = req.params.id as string
    const logs = await this.service.getAuditLogs(payrollId)
    res.status(HttpStatusCode.OK).json({ data: logs })
  }

  async submitPayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const payroll = await this.service.submitPayroll(id, actorId)
    res.status(HttpStatusCode.OK).json({ data: payroll })
  }

  async approvePayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const approverId = (req as IAuthenticatedRequest).user.empId
    const payroll = await this.service.approvePayroll(id, approverId)
    res.status(HttpStatusCode.OK).json({ data: payroll })
  }

  async rejectPayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const approverId = (req as IAuthenticatedRequest).user.empId
    const { reason } = rejectPayrollSchema.parse(req.body)
    const payroll = await this.service.rejectPayroll(id, approverId, reason)
    res.status(HttpStatusCode.OK).json({ data: payroll })
  }

  async reopenPayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const payroll = await this.service.reopenPayroll(id, actorId)
    res.status(HttpStatusCode.OK).json({ data: payroll })
  }

  async markPayrollPaid(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const payroll = await this.service.markPayrollPaid(id, actorId)
    res.status(HttpStatusCode.OK).json({ data: payroll })
  }

  async deletePayroll(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    await this.service.deletePayroll(id, actorId)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  async getPayslip(req: Request, res: Response) {
    const payrollId = req.params.id as string
    const empId = req.params.empId as string
    const payslip = await this.service.getPayslip(payrollId, empId)
    res.status(HttpStatusCode.OK).json({ data: payslip })
  }

  async getMyPayslips(req: Request, res: Response) {
    const employeeId = (req as IAuthenticatedRequest).user.empId
    const payslips = await this.service.getMyPayslips(employeeId)
    res.status(HttpStatusCode.OK).json({ data: payslips })
  }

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
    res.status(HttpStatusCode.CREATED).json({ data: feedback })
  }

  async getEmployeePayslips(req: Request, res: Response) {
    const employeeId = req.params.empId as string
    const payslips = await this.service.getMyPayslips(employeeId)
    res.status(HttpStatusCode.OK).json({ data: payslips })
  }
}
