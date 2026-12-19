import { z } from "zod"

import { SALARY_COMPONENT_TYPES } from "../constants/entities/payroll.config.js"
import { mcpServer } from "../mcp.js"
import { payrollService } from "../services/payroll.service.js"
import { requireSession } from "../utils/session-guard.js"
import { buildError, buildSuccess , extractErrorMessage } from "../utils/tool-response.js"

export const registerPayrollTools = () => {
  // GROUP A — SALARY COMPONENTS (5 tools)

  mcpServer.tool(
    "salary_component_list",
    "Get a list of all salary components. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
    },
    async ({ sessionId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.listSalaryComponents(session)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch salary components", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "salary_component_create",
    "Create a new salary component (addition or deduction). Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      name: z.string().min(1).describe('Name of the component (e.g. "Lunch Allowance")'),
      type: z.enum(SALARY_COMPONENT_TYPES).describe("Component type"),
      valueType: z.enum(["currency", "number", "percentage"]).describe("Value type format"),
      formula: z.string().min(1).describe("Calculation formula"),
      description: z.string().optional().describe("Description of the component"),
    },
    async ({ sessionId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.createSalaryComponent(session, payload)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to create salary component", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "salary_component_update",
    "Update an existing salary component. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      componentId: z.string().describe("ID of the salary component to update"),
      name: z.string().min(1).optional().describe("Name of the component"),
      type: z.enum(SALARY_COMPONENT_TYPES).optional().describe("Component type"),
      valueType: z
        .enum(["currency", "number", "percentage"])
        .optional()
        .describe("Value type format"),
      formula: z.string().min(1).optional().describe("Calculation formula"),
      description: z.string().optional().describe("Description of the component"),
    },
    async ({ sessionId, componentId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.updateSalaryComponent(
          session,
          componentId,
          Object.keys(payload).length > 0 ? payload : {},
        )
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to update salary component", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "salary_component_delete",
    "Delete a salary component. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      componentId: z.string().describe("ID of the salary component to delete"),
    },
    async ({ sessionId, componentId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.deleteSalaryComponent(session, componentId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to delete salary component", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "salary_component_validate_formula",
    "Validate the correctness of a salary formula. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      formula: z.string().min(1).describe("The formula to validate"),
    },
    async ({ sessionId, formula }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.validateFormula(session, { formula })
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to validate formula", extractErrorMessage(error))
      }
    },
  )

  // GROUP B — SALARY VARIABLES (4 tools)

  mcpServer.tool(
    "salary_variable_list",
    "Get a list of all salary variables. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
    },
    async ({ sessionId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.listSalaryVariables(session)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch salary variables", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "salary_variable_get",
    "Get the details of a single salary variable. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      variableId: z.string().describe("ID of the salary variable"),
    },
    async ({ sessionId, variableId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.getSalaryVariable(session, variableId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch salary variable", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "salary_variable_create",
    "Create a new salary variable. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      code: z.string().min(1).describe('Variable code (e.g. "TAX_RATE")'),
      name: z.string().min(1).describe("Name of the variable"),
      value: z.number().describe("Numeric value of the variable"),
      description: z.string().optional().describe("Description"),
    },
    async ({ sessionId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.createSalaryVariable(session, payload)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to create salary variable", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "salary_variable_update",
    "Update an existing salary variable. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      variableId: z.string().describe("ID of the salary variable to update"),
      code: z.string().min(1).optional().describe("Variable code"),
      name: z.string().min(1).optional().describe("Name of the variable"),
      value: z.number().optional().describe("Numeric value of the variable"),
      description: z.string().optional().describe("Description"),
    },
    async ({ sessionId, variableId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.updateSalaryVariable(
          session,
          variableId,
          Object.keys(payload).length > 0 ? payload : {},
        )
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to update salary variable", extractErrorMessage(error))
      }
    },
  )

  // GROUP C — PAYSLIP TEMPLATES (4 tools)

  mcpServer.tool(
    "payslip_template_list",
    "Get a list of all payslip templates. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
    },
    async ({ sessionId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.listPayslipTemplates(session)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch payslip templates", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payslip_template_create",
    "Create a new payslip template. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      name: z.string().min(1).describe("Name of the template"),
      componentIds: z.string().describe("Comma-separated list of component IDs to include"),
      description: z.string().optional().describe("Description"),
    },
    async ({ sessionId, name, componentIds, description }) => {
      try {
        const session = requireSession(sessionId)
        const componentIdsArray = componentIds
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0)
        const data = await payrollService.createPayslipTemplate(session, {
          name,
          componentIds: componentIdsArray,
          ...(description && { description }),
        })
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to create payslip template", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payslip_template_update",
    "Update an existing payslip template. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      templateId: z.string().describe("ID of the payslip template to update"),
      name: z.string().min(1).optional().describe("Name of the template"),
      componentIds: z
        .string()
        .optional()
        .describe("Comma-separated list of component IDs to include"),
      description: z.string().optional().describe("Description"),
    },
    async ({ sessionId, templateId, name, componentIds, description }) => {
      try {
        const session = requireSession(sessionId)
        const payload: any = {}
        if (name !== undefined) payload.name = name
        if (description !== undefined) payload.description = description
        if (componentIds !== undefined) {
          payload.componentIds = componentIds
            .split(",")
            .map((s) => s.trim())
            .filter((s) => s.length > 0)
        }
        const data = await payrollService.updatePayslipTemplate(session, templateId, payload)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to update payslip template", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payslip_template_delete",
    "Delete a payslip template. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      templateId: z.string().describe("ID of the payslip template to delete"),
    },
    async ({ sessionId, templateId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.deletePayslipTemplate(session, templateId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to delete payslip template", extractErrorMessage(error))
      }
    },
  )

  // GROUP D — EMPLOYEE SALARY CONFIG (3 tools)

  mcpServer.tool(
    "salary_config_get",
    "Get the current salary configuration of a specific employee. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      employeeId: z.string().describe("ID of the employee"),
    },
    async ({ sessionId, employeeId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.getEmployeeSalaryConfig(session, employeeId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch employee salary config", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "salary_config_get_history",
    "Get the history of salary configurations for a specific employee. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      employeeId: z.string().describe("ID of the employee"),
    },
    async ({ sessionId, employeeId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.getEmployeeSalaryConfigHistory(session, employeeId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch employee salary config history", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "salary_config_set",
    "Create a new salary configuration for one employee. Ask for employee ID, active payslip template ID, non-negative base salary, and the effective date. The backend automatically closes the prior active configuration; do not ask for an end date. Restricted to users with payroll.create permission.",
    {
      sessionId: z.string().describe("Active session ID"),
      employeeId: z.string().describe("ID of the employee"),
      templateId: z.string().min(1).describe("ID of the active payslip template to apply"),
      baseSalary: z.number().min(0).describe("Non-negative base salary amount"),
      effectiveFrom: z
        .string()
        .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid effective date")
        .describe("Effective date, preferably YYYY-MM-DD"),
      note: z.string().optional().describe("Notes for this configuration change"),
    },
    async ({ sessionId, employeeId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.setEmployeeSalaryConfig(session, employeeId, payload)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to set employee salary config", extractErrorMessage(error))
      }
    },
  )

  // GROUP E — PAYROLLS & PAYSLIPS (7 tools)

  mcpServer.tool(
    "payroll_get_settings",
    "Get current payroll automated generation schedule settings. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
    },
    async ({ sessionId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.getPayrollSettings(session)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch payroll settings", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payroll_update_settings",
    "Update the complete payroll generation and approval schedule. Ask for all six fields. Both days must be 1-28, and the approval day cannot be before the generation day. Restricted to users with payroll.update permission.",
    {
      sessionId: z.string().describe("Active session ID"),
      triggerDay: z
        .number()
        .int()
        .min(1)
        .max(28)
        .describe("Day of the month to trigger payroll generation"),
      triggerHour: z.number().int().min(0).max(23).describe("Hour to trigger payroll generation"),
      triggerMinute: z
        .number()
        .int()
        .min(0)
        .max(59)
        .describe("Minute to trigger payroll generation"),
      approvalDay: z
        .number()
        .int()
        .min(1)
        .max(28)
        .describe("Day of the month to automatically approve payroll; must be on or after triggerDay"),
      approvalHour: z.number().int().min(0).max(23).describe("Hour to automatically approve payroll"),
      approvalMinute: z
        .number()
        .int()
        .min(0)
        .max(59)
        .describe("Minute to automatically approve payroll"),
    },
    async ({ sessionId, triggerDay, approvalDay, ...payload }) => {
      try {
        if (approvalDay < triggerDay) {
          return buildError(
            "Invalid payroll schedule",
            "approvalDay must be greater than or equal to triggerDay",
          )
        }
        const session = requireSession(sessionId)
        const data = await payrollService.updatePayrollSettings(session, {
          triggerDay,
          approvalDay,
          ...payload,
        })
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to update payroll settings", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payroll_generate",
    "Manually generate a payroll for a month and year. Ask for month and year; name is optional because the backend creates the default Vietnamese payroll name when omitted. Restricted to users with payroll.create permission.",
    {
      sessionId: z.string().describe("Active session ID"),
      periodMonth: z.number().int().min(1).max(12).describe("Month of the payroll period (1-12)"),
      periodYear: z.number().int().min(2000).describe("Year of the payroll period (e.g. 2026)"),
      name: z
        .string()
        .min(1)
        .optional()
        .describe('Optional payroll name; defaults to "Bảng lương tháng {month}/{year}"'),
    },
    async ({ sessionId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.generatePayroll(session, payload)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to generate payroll", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payroll_list",
    "Get generated payrolls. Restricted to users with payroll.read permission.",
    {
      sessionId: z.string().describe("Active session ID"),
    },
    async ({ sessionId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.listPayrolls(session)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch payrolls", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payroll_get",
    "Get details of a specific payroll run including all payslips. Restricted to Admin, HR Manager, and General Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      payrollId: z.string().describe("ID of the payroll run"),
    },
    async ({ sessionId, payrollId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.getPayroll(session, payrollId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch payroll details", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payroll_approve",
    "Approve a payroll run. Restricted to Admin and General Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      payrollId: z.string().describe("ID of the payroll run to approve"),
    },
    async ({ sessionId, payrollId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.approvePayroll(session, payrollId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to approve payroll", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payroll_reject",
    "Reject a payroll run with a non-empty reason. Restricted to users with payroll.approve permission.",
    {
      sessionId: z.string().describe("Active session ID"),
      payrollId: z.string().describe("ID of the payroll run to reject"),
      reason: z.string().min(1).describe("Reason for rejection"),
    },
    async ({ sessionId, payrollId, reason }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.rejectPayroll(session, payrollId, { reason })
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to reject payroll", extractErrorMessage(error))
      }
    },
  )

  // Note: These methods are mapped based on the detailed endpoint URLs
  mcpServer.tool(
    "payroll_get_payslip",
    "Get a specific payslip for an employee from a specific payroll run. Restricted to Admin, HR Manager, and General Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      payrollId: z.string().describe("ID of the payroll run"),
      employeeId: z.string().describe("ID of the employee"),
    },
    async ({ sessionId, payrollId, employeeId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.getPayslip(session, payrollId, employeeId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch payslip", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payroll_get_employee_payslips",
    "Get all historical payslips for a specific employee across all payroll runs. Restricted to Admin and HR Manager.",
    {
      sessionId: z.string().describe("Active session ID"),
      employeeId: z.string().describe("ID of the employee"),
    },
    async ({ sessionId, employeeId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.getEmployeePayslips(session, employeeId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch employee payslips", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "payroll_get_my_payslips",
    "Get all payslips belonging to the currently authenticated employee. Available to all roles.",
    {
      sessionId: z.string().describe("Active session ID"),
    },
    async ({ sessionId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await payrollService.getMyPayslips(session)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch my payslips", extractErrorMessage(error))
      }
    },
  )
}
