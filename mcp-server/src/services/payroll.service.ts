import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type {
  CreatePayslipTemplateInput,
  CreateSalaryComponentInput,
  GeneratePayrollInput,
  RejectPayrollInput,
  SetSalaryConfigInput,
  UpdatePayrollSettingsInput,
  UpdatePayslipTemplateInput,
  UpdateSalaryComponentInput,
  ValidateFormulaInput,
} from "../schemas/payroll.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Proxies salary components, payslip templates, employee salary configurations,
 * payroll runs, adjustments, advances, and payslip lookups to DevCore ERP.
 *
 * @layer Service
 */
export class PayrollService extends BaseApiService {
  // Salary Components

  /**
   * Lists all configured salary components (additions, deductions, and info formulas).
   *
   * @param session - Active MCP session.
   * @returns Salary component collection payload.
   * @throws {Error} When unauthorized or lookup fails.
   */
  public async listSalaryComponents(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.SALARY_COMPONENTS,
      )
      return res.data
    }, "Failed to fetch salary components")
  }

  /**
   * Creates a new salary component with a constant or HyperFormula expression.
   *
   * @param session - Active MCP session.
   * @param data - Salary component definition payload.
   * @returns Created salary component payload.
   * @throws {Error} When formula validation or authorization fails.
   */
  public async createSalaryComponent(session: ISessionData, data: CreateSalaryComponentInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.SALARY_COMPONENTS,
        data,
      )
      return res.data
    }, "Failed to create salary component")
  }

  /**
   * Updates an existing salary component by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Salary component CUID.
   * @param data - Partial component updates.
   * @returns Updated salary component payload.
   * @throws {Error} When the component is missing or formula validation fails.
   */
  public async updateSalaryComponent(
    session: ISessionData,
    id: string,
    data: UpdateSalaryComponentInput,
  ) {
    return this.execute(async () => {
      const res = await this.client(session).put(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.SALARY_COMPONENT_BY_ID(id),
        data,
      )
      return res.data
    }, "Failed to update salary component")
  }

  /**
   * Deletes a salary component by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Salary component CUID.
   * @returns Deletion confirmation payload.
   * @throws {Error} When the component is referenced or caller lacks permission.
   */
  public async deleteSalaryComponent(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.SALARY_COMPONENT_BY_ID(id),
      )
      return res.data
    }, "Failed to delete salary component")
  }

  /**
   * Validates a HyperFormula salary expression without persisting any component.
   *
   * @param session - Active MCP session.
   * @param data - Formula string and optional component code context.
   * @returns Formula validation report from the backend engine.
   * @throws {Error} When validation request fails.
   */
  public async validateFormula(session: ISessionData, data: ValidateFormulaInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.SALARY_COMPONENT_VALIDATE,
        data,
      )
      return res.data
    }, "Failed to validate formula")
  }

  /**
   * Retrieves supported Excel/HyperFormula functions and active component variable symbols.
   *
   * @param session - Active MCP session.
   * @returns Formula catalog metadata.
   * @throws {Error} When catalog lookup fails.
   */
  public async getFormulaCatalog(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.SALARY_COMPONENT_CATALOG,
      )
      return res.data
    }, "Failed to fetch Excel formula catalog")
  }

  /**
   * Lists period-scoped bonus and penalty payroll adjustments.
   *
   * @param session - Active MCP session.
   * @returns Payroll adjustment list payload.
   * @throws {Error} When unauthorized or query fails.
   */
  public async listPayrollAdjustments(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.ADJUSTMENTS,
      )
      return res.data
    }, "Failed to fetch payroll adjustments")
  }

  /**
   * Lists salary advance requests and remaining repayment balances.
   *
   * @param session - Active MCP session.
   * @returns Salary advance list payload.
   * @throws {Error} When unauthorized or query fails.
   */
  public async listSalaryAdvances(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.ADVANCES)
      return res.data
    }, "Failed to fetch salary advances")
  }

  // Payslip Templates

  /**
   * Lists all payslip templates configured in the organization.
   *
   * @param session - Active MCP session.
   * @returns Payslip template collection payload.
   * @throws {Error} When unauthorized or query fails.
   */
  public async listPayslipTemplates(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYSLIP_TEMPLATES,
      )
      return res.data
    }, "Failed to fetch payslip templates")
  }

  /**
   * Creates a payslip template composed of ordered salary component IDs.
   *
   * @param session - Active MCP session.
   * @param data - Template name, optional description, and component CUID list.
   * @returns Created payslip template payload.
   * @throws {Error} When validation or authorization fails.
   */
  public async createPayslipTemplate(session: ISessionData, data: CreatePayslipTemplateInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYSLIP_TEMPLATES,
        data,
      )
      return res.data
    }, "Failed to create payslip template")
  }

  /**
   * Updates an existing payslip template by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Payslip template CUID.
   * @param data - Partial template updates.
   * @returns Updated payslip template payload.
   * @throws {Error} When the template is missing or validation fails.
   */
  public async updatePayslipTemplate(
    session: ISessionData,
    id: string,
    data: UpdatePayslipTemplateInput,
  ) {
    return this.execute(async () => {
      const res = await this.client(session).put(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYSLIP_TEMPLATE_BY_ID(id),
        data,
      )
      return res.data
    }, "Failed to update payslip template")
  }

  /**
   * Deletes a payslip template by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Payslip template CUID.
   * @returns Deletion confirmation payload.
   * @throws {Error} When the template is still assigned or unauthorized.
   */
  public async deletePayslipTemplate(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYSLIP_TEMPLATE_BY_ID(id),
      )
      return res.data
    }, "Failed to delete payslip template")
  }

  // Employee Salary Config

  /**
   * Fetches the active salary configuration for a single employee.
   *
   * @param session - Active MCP session.
   * @param empId - Target employee CUID.
   * @returns Current salary configuration payload.
   * @throws {Error} When unauthorized or employee config is missing.
   */
  public async getEmployeeSalaryConfig(session: ISessionData, empId: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.EMPLOYEE_SALARY_CONFIG(empId),
      )
      return res.data
    }, "Failed to fetch employee salary config")
  }

  /**
   * Fetches historical salary configuration versions for a single employee.
   *
   * @param session - Active MCP session.
   * @param empId - Target employee CUID.
   * @returns Chronological salary configuration history payload.
   * @throws {Error} When unauthorized or lookup fails.
   */
  public async getEmployeeSalaryConfigHistory(session: ISessionData, empId: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.EMPLOYEE_SALARY_CONFIG_HISTORY(empId),
      )
      return res.data
    }, "Failed to fetch employee salary config history")
  }

  /**
   * Assigns a new salary configuration to an employee; backend auto-closes any prior active version.
   *
   * @param session - Active MCP session.
   * @param empId - Target employee CUID.
   * @param data - Template ID, non-negative base salary, effective date, and optional note.
   * @returns Newly created salary configuration payload.
   * @throws {Error} When validation or authorization fails.
   */
  public async setEmployeeSalaryConfig(
    session: ISessionData,
    empId: string,
    data: SetSalaryConfigInput,
  ) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.EMPLOYEE_SALARY_CONFIG(empId),
        data,
      )
      return res.data
    }, "Failed to set employee salary config")
  }

  // Payrolls & Payslips

  /**
   * Retrieves automated monthly payroll generation and approval schedule settings.
   *
   * @param session - Active MCP session.
   * @returns Global payroll schedule settings payload.
   * @throws {Error} When unauthorized or lookup fails.
   */
  public async getPayrollSettings(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYROLL_SETTINGS,
      )
      return res.data
    }, "Failed to fetch payroll settings")
  }

  /**
   * Replaces the automated payroll generation and approval day/hour/minute schedule.
   *
   * @param session - Active MCP session.
   * @param data - Validated trigger and approval timing (`approvalDay >= triggerDay`).
   * @returns Updated payroll schedule settings payload.
   * @throws {Error} When validation or authorization fails.
   */
  public async updatePayrollSettings(session: ISessionData, data: UpdatePayrollSettingsInput) {
    return this.execute(async () => {
      const res = await this.client(session).put(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYROLL_SETTINGS,
        data,
      )
      return res.data
    }, "Failed to update payroll settings")
  }

  /**
   * Triggers calculation and persistence of a monthly payroll run.
   *
   * @param session - Active MCP session.
   * @param data - Payroll period month (`1-12`), year, and optional custom run name.
   * @returns Generated payroll run payload.
   * @throws {Error} When a payroll for the period already exists or calculation fails.
   */
  public async generatePayroll(session: ISessionData, data: GeneratePayrollInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYROLL_GENERATE,
        data,
      )
      return res.data
    }, "Failed to generate payroll")
  }

  /**
   * Lists generated payroll runs visible to the authenticated user.
   *
   * @param session - Active MCP session.
   * @returns Payroll run collection payload.
   * @throws {Error} When unauthorized or query fails.
   */
  public async listPayrolls(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYROLLS)
      return res.data
    }, "Failed to fetch payrolls")
  }

  /**
   * Fetches full details and embedded payslips for a specific payroll run.
   *
   * @param session - Active MCP session.
   * @param id - Payroll run CUID.
   * @returns Payroll detail payload.
   * @throws {Error} When the payroll run is missing or unauthorized.
   */
  public async getPayroll(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYROLL_BY_ID(id),
      )
      return res.data
    }, "Failed to fetch payroll")
  }

  /**
   * Approves a pending payroll run (Admin / General Manager).
   *
   * @param session - Active MCP session.
   * @param id - Payroll run CUID to approve.
   * @returns Approved payroll run payload.
   * @throws {Error} When caller lacks approval rights or state transition is invalid.
   */
  public async approvePayroll(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYROLL_APPROVE(id),
      )
      return res.data
    }, "Failed to approve payroll")
  }

  /**
   * Rejects a pending payroll run with a mandatory reason.
   *
   * @param session - Active MCP session.
   * @param id - Payroll run CUID to reject.
   * @param data - Non-empty rejection explanation.
   * @returns Rejected payroll run payload.
   * @throws {Error} When caller lacks approval rights or rejection fails.
   */
  public async rejectPayroll(session: ISessionData, id: string, data: RejectPayrollInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYROLL_REJECT(id),
        data,
      )
      return res.data
    }, "Failed to reject payroll")
  }

  /**
   * Retrieves a single employee's payslip from a specific payroll run.
   *
   * @param session - Active MCP session.
   * @param payrollId - Payroll run CUID.
   * @param empId - Employee CUID.
   * @returns Payslip breakdown payload.
   * @throws {Error} When the payslip does not exist or caller is unauthorized.
   */
  public async getPayslip(session: ISessionData, payrollId: string, empId: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.PAYROLL_PAYSLIP(payrollId, empId),
      )
      return res.data
    }, "Failed to fetch payslip")
  }

  /**
   * Retrieves all historical payslips for a specific employee across payroll runs.
   *
   * @param session - Active MCP session.
   * @param empId - Target employee CUID.
   * @returns Payslip history list payload.
   * @throws {Error} When unauthorized or query fails.
   */
  public async getEmployeePayslips(session: ISessionData, empId: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.EMPLOYEE_PAYSLIPS(empId),
      )
      return res.data
    }, "Failed to fetch employee payslips")
  }

  /**
   * Retrieves all payslips belonging to the currently authenticated employee.
   *
   * @param session - Active MCP session.
   * @returns Authenticated employee's payslip collection.
   * @throws {Error} When the backend query fails.
   */
  public async getMyPayslips(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PAYROLL.MY_PAYSLIPS,
      )
      return res.data
    }, "Failed to fetch my payslips")
  }
}

/** Shared payroll service instance for MCP payroll tools. */
export const payrollService = new PayrollService()
