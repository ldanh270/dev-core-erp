import {
  CONTRACT_STATUS_VALUES,
  CONTRACT_TYPES,
  type IContractStatus,
  type IContractType,
} from "@/configs/entities/employee-contract.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { IEmployeeContractService } from "@/services/employee-contract.service.ts"
import { IApiResponse } from "@/types"
import {
  ICreateContractDto,
  IEmployeeContract,
  IPaginatedContracts,
  IRenewContractDto,
  ITerminateContractDto,
  IUpdateContractDto,
} from "@/types/employee-contract.types.ts"

import { Response } from "express"

const DEFAULT_CONTRACT_PAGE = 1
const DEFAULT_CONTRACT_LIMIT = 50
const DEFAULT_EXPIRING_DAYS = 30

/**
 * HTTP controller for employee contract lifecycle endpoints (CRUD, expiration alerts, renewal, termination).
 * Delegates all contract validation and salary-sync rules to `IEmployeeContractService`.
 *
 * @layer Controller
 */
export class EmployeeContractController {
  constructor(private readonly service: IEmployeeContractService) {}

  /**
   * Lists paginated employee contracts filtered by employee, status, contract type, and keyword.
   *
   * @param req - Authenticated request carrying optional query filters and pagination params.
   * @param res - Express response returning `{ data: IPaginatedContracts, error: null }`.
   */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IPaginatedContracts>>) => {
    const { employeeId, status, type, search, page, limit } = req.query as Record<string, unknown>
    const normalizedSearch = typeof search === "string" && search.trim() ? search.trim() : undefined
    const result = await this.service.listContracts({
      employeeId: employeeId as string,
      status:
        status && (CONTRACT_STATUS_VALUES as readonly string[]).includes(status as string)
          ? (status as IContractStatus)
          : undefined,
      type:
        type && (CONTRACT_TYPES as readonly string[]).includes(type as string)
          ? (type as IContractType)
          : undefined,
      search: normalizedSearch,
      page: page ? Number(page) : DEFAULT_CONTRACT_PAGE,
      limit: limit ? Number(limit) : DEFAULT_CONTRACT_LIMIT,
    })
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /**
   * Fetches a single employee contract record by primary ID.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning the contract detail.
   */
  getById = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract>>) => {
    const contract = await this.service.getById(String(req.params.id))
    res.status(HttpStatusCode.OK).json({ data: contract, error: null })
  }

  /**
   * Lists contracts belonging to a specific employee, optionally including inactive/expired records.
   *
   * @param req - Authenticated request with `:employeeId` param and optional `includeInactive` flag.
   * @param res - Express response returning the employee's contract history.
   */
  getByEmployeeId = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract[]>>) => {
    const includeInactive = req.query.includeInactive === "true"
    const contracts = await this.service.getByEmployeeId(
      String(req.params.employeeId),
      includeInactive,
    )
    res.status(HttpStatusCode.OK).json({ data: contracts, error: null })
  }

  /**
   * Lists active contracts scheduled to expire within the specified lookahead window in days.
   *
   * @param req - Authenticated request with optional `days` query parameter (defaults to 30).
   * @param res - Express response returning soon-to-expire contracts.
   */
  getExpiring = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract[]>>) => {
    const days = Number(req.query.days) || DEFAULT_EXPIRING_DAYS
    const contracts = await this.service.getExpiringContracts(days)
    res.status(HttpStatusCode.OK).json({ data: contracts, error: null })
  }

  /**
   * Creates a new employment contract and synchronizes associated employee compensation metadata.
   *
   * @param req - Authenticated request carrying `ICreateContractDto` body.
   * @param res - Express response returning `201 Created` with the created contract.
   */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract>>) => {
    const data = req.body as ICreateContractDto
    const actorId = req.user?.empId as string
    const contract = await this.service.createContract(data, actorId)
    res.status(HttpStatusCode.CREATED).json({ data: contract, error: null })
  }

  /**
   * Updates mutable attributes of an existing employment contract by ID.
   *
   * @param req - Authenticated request with `:id` param and `IUpdateContractDto` body.
   * @param res - Express response returning the updated contract.
   */
  update = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract>>) => {
    const data = req.body as IUpdateContractDto
    const actorId = req.user?.empId as string
    const contract = await this.service.updateContract(String(req.params.id), data, actorId)
    res.status(HttpStatusCode.OK).json({ data: contract, error: null })
  }

  /**
   * Terminates an active contract with an effective date and termination reason.
   *
   * @param req - Authenticated request with `:id` param and `ITerminateContractDto` body.
   * @param res - Express response returning the terminated contract.
   */
  terminate = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract>>) => {
    const data = req.body as ITerminateContractDto
    const contract = await this.service.terminateContract(String(req.params.id), data)
    res.status(HttpStatusCode.OK).json({ data: contract, error: null })
  }

  /**
   * Renews an existing contract by creating a successor contract period and closing the prior one.
   *
   * @param req - Authenticated request with `:id` param and `IRenewContractDto` body.
   * @param res - Express response returning the renewed contract.
   */
  renew = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract>>) => {
    const data = req.body as IRenewContractDto
    const actorId = req.user?.empId as string
    const contract = await this.service.renewContract(String(req.params.id), data, actorId)
    res.status(HttpStatusCode.OK).json({ data: contract, error: null })
  }

  /**
   * Soft-deletes a contract record by primary ID.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning `{ data: true, error: null }`.
   */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<boolean>>) => {
    await this.service.deleteContract(String(req.params.id))
    res.status(HttpStatusCode.OK).json({ data: true, error: null })
  }
}
