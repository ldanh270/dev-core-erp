import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  CreateEmployeeSchemaType,
  ListEmployeesQuerySchemaType,
  UpdateEmployeeSchemaType,
  UpdateEmployeeStatusSchemaType,
} from "@/schemas/employee.schema.ts"
import { IApiResponse, IEmployee, IEmployeeService, IPaginatedEmployeesDto } from "@/types"
import { NotFoundError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * HTTP controller for employee directory CRUD, approver lookup, employee code generation,
 * and lifecycle status transitions.
 *
 * @layer Controller
 */
export class EmployeeController {
  constructor(private readonly service: IEmployeeService) {}

  /** Lists paginated employees filtered by query parameters (`page`, `limit`, `search`, `status`). */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IPaginatedEmployeesDto>>) => {
    const query = req.query as unknown as ListEmployeesQuerySchemaType
    const paginatedEmployees = await this.service.listEmployees(query)
    res.status(HttpStatusCode.OK).json({ data: paginatedEmployees, error: null })
  }

  /** Lists active employees eligible to approve organizational applications. */
  listApprovers = async (_req: IAuthRequest, res: Response<IApiResponse<unknown[]>>) => {
    const approvers = await this.service.listApprovers()
    res.status(HttpStatusCode.OK).json({ data: approvers, error: null })
  }

  /** Returns the next sequential employee identifier (`Emp0001`, `Emp0002`, ...) for new-hire forms. */
  getNextCode = async (
    _req: IAuthRequest,
    res: Response<IApiResponse<{ employeeCode: string }>>,
  ) => {
    const employeeCode = await this.service.getNextEmployeeCode()
    res.status(HttpStatusCode.OK).json({ data: { employeeCode }, error: null })
  }

  /** Fetches a single employee profile by ID or throws `NotFoundError`. */
  getOne = async (req: IAuthRequest, res: Response<IApiResponse<IEmployee>>) => {
    const employee = await this.service.getEmployee(String(req.params.id))
    if (!employee) {
      throw new NotFoundError("Employee not found")
    }
    res.status(HttpStatusCode.OK).json({ data: employee, error: null })
  }

  /** Creates a new employee record and initializes default role and onboarding metadata. */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IEmployee>>) => {
    const data = req.body as CreateEmployeeSchemaType
    const employee = await this.service.createEmployee(data)
    res.status(HttpStatusCode.CREATED).json({ data: employee, error: null })
  }

  /** Updates mutable employee profile and organizational hierarchy fields or throws `NotFoundError`. */
  update = async (req: IAuthRequest, res: Response<IApiResponse<IEmployee>>) => {
    const data = req.body as UpdateEmployeeSchemaType
    const actorId = req.user?.empId
    const employee = await this.service.updateEmployee(String(req.params.id), data, actorId, req.ip)
    if (!employee) {
      throw new NotFoundError("Employee not found")
    }
    res.status(HttpStatusCode.OK).json({ data: employee, error: null })
  }

  /** Transitions an employee's employment status (`ACTIVE`, `INACTIVE`, `ON_LEAVE`, `TERMINATED`). */
  updateStatus = async (req: IAuthRequest, res: Response<IApiResponse<IEmployee>>) => {
    const { status } = req.body as UpdateEmployeeStatusSchemaType
    const actorId = req.user?.empId
    const employee = await this.service.updateStatus(String(req.params.id), status, actorId, req.ip)
    if (!employee) {
      throw new NotFoundError("Employee not found")
    }
    res.status(HttpStatusCode.OK).json({ data: employee, error: null })
  }

  /** Soft-deletes an employee record or throws `NotFoundError` when missing. */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<boolean>>) => {
    const success = await this.service.deleteEmployee(String(req.params.id))
    if (!success) {
      throw new NotFoundError("Employee not found")
    }
    res.status(HttpStatusCode.OK).json({ data: true, error: null })
  }
}
