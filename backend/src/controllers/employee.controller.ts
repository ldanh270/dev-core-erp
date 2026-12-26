import { ErrorCode } from "@/configs/system/error-code.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  CreateEmployeeSchemaType,
  ListEmployeesQuerySchemaType,
  UpdateEmployeeSchemaType,
  UpdateEmployeeStatusSchemaType,
} from "@/schemas/employee.schema.ts"
import { IApiResponse, IEmployee, IEmployeeService, IPaginatedEmployeesDto } from "@/types"
import { AppError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * Controller class to handle all HTTP request adapters for the Employee resource.
 * Interacts with the IEmployeeService to execute business rules.
 */
export class EmployeeController {
  /**
   * Initializes the controller with the Employee service dependency.
   * Uses Constructor Injection.
   * @param service Concrete implementation of IEmployeeService.
   */
  constructor(private service: IEmployeeService) {}

  /**
   * HTTP GET /employees
   * Retrieves a paginated list of employees based on query filter params.
   * @route GET /employees
   * @param req Express Request object containing query filters (page, limit, search, status, etc.)
   * @param res Express Response object returning paginated data
   */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IPaginatedEmployeesDto>>) => {
    const query = req.query as unknown as ListEmployeesQuerySchemaType
    const paginatedEmployees = await this.service.listEmployees(query)
    res.status(HttpStatusCode.OK).json({ data: paginatedEmployees, error: null })
  }

  /**
   * HTTP GET /employees/approvers
   * Returns a flat list of employees who hold approver-eligible roles.
   * Used to populate the "Người duyệt đơn" dropdown in the application form.
   * @route GET /employees/approvers
   */
  listApprovers = async (req: IAuthRequest, res: Response<IApiResponse<unknown[]>>) => {
    const approvers = await this.service.listApprovers()
    res.status(HttpStatusCode.OK).json({ data: approvers, error: null })
  }

  /**
   * Returns the next sequential employee identifier (`Emp0001`, `Emp0002`, ...) for new-hire forms.
   */
  getNextCode = async (
    _req: IAuthRequest,
    res: Response<IApiResponse<{ employeeCode: string }>>,
  ) => {
    const employeeCode = await this.service.getNextEmployeeCode()
    res.status(HttpStatusCode.OK).json({ data: { employeeCode }, error: null })
  }

  /**
   * HTTP GET /employees/:id
   * Retrieves a single employee by their unique ID.
   * @route GET /employees/:id
   * @param req Express Request object containing the employee ID param
   * @param res Express Response object returning the employee domain object
   */
  getOne = async (req: IAuthRequest, res: Response<IApiResponse<IEmployee>>) => {
    const employee = await this.service.getEmployee(String(req.params.id))
    if (!employee) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        data: null,
        error: { message: "Employee not found", code: ErrorCode.NOT_FOUND },
      })
    }
    res.status(HttpStatusCode.OK).json({ data: employee, error: null })
  }

  /**
   * HTTP POST /employees
   * Handles the creation of a new employee record.
   * @route POST /employees
   * @param req Express Request object containing body details mapping to CreateEmployeeSchemaType
   * @param res Express Response object returning the newly created Employee record
   */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IEmployee>>) => {
    const data = req.body as CreateEmployeeSchemaType
    const employee = await this.service.createEmployee(data)
    res.status(HttpStatusCode.CREATED).json({ data: employee, error: null })
  }

  /**
   * HTTP PATCH /employees/:id
   * Handles updating an existing employee's details partially.
   * @route PATCH /employees/:id
   * @param req Express Request object containing ID param and partial details in body
   * @param res Express Response object returning the updated Employee record
   */
  update = async (req: IAuthRequest, res: Response<IApiResponse<IEmployee>>) => {
    const data = req.body as UpdateEmployeeSchemaType
    const actorId = req.user?.empId
    const employee = await this.service.updateEmployee(String(req.params.id), data, actorId, req.ip)
    if (!employee) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        data: null,
        error: { message: "Employee not found", code: ErrorCode.NOT_FOUND },
      })
    }
    res.status(HttpStatusCode.OK).json({ data: employee, error: null })
  }

  /**
   * HTTP PATCH /employees/:id/status
   * Updates an employee's employment status.
   * @route PATCH /employees/:id/status
   * @param req Express Request object containing status in body
   * @param res Express Response object returning the updated Employee record
   */
  updateStatus = async (req: IAuthRequest, res: Response<IApiResponse<IEmployee>>) => {
    const { status } = req.body as UpdateEmployeeStatusSchemaType
    const actorId = req.user?.empId
    const employee = await this.service.updateStatus(String(req.params.id), status, actorId, req.ip)
    if (!employee) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        data: null,
        error: { message: "Employee not found", code: ErrorCode.NOT_FOUND },
      })
    }
    res.status(HttpStatusCode.OK).json({ data: employee, error: null })
  }

  /**
   * HTTP DELETE /employees/:id
   * Handles soft deleting an employee (marks status as terminated).
   * @route DELETE /employees/:id
   * @param req Express Request object containing the employee ID param
   * @param res Express Response object returning success indication
   */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<boolean>>) => {
    const success = await this.service.deleteEmployee(String(req.params.id))
    if (!success) {
      throw new AppError(
        "Employee not found",
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.CONTROLLER,
        ErrorCode.NOT_FOUND,
      )
    }
    res.status(HttpStatusCode.OK).json({ data: true, error: null })
  }
}
