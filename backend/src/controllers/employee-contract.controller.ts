import {
  CONTRACT_STATUS_VALUES,
  CONTRACT_TYPES,
  type IContractStatus,
  type IContractType,
} from "@/configs/entities/employee-contract.config.ts"
import { ErrorCode } from "@/configs/system/error-code.config.ts"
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

export class EmployeeContractController {
  constructor(private readonly service: IEmployeeContractService) {}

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
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 50,
    })
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  getById = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract>>) => {
    const contract = await this.service.getById(String(req.params.id))
    res.status(HttpStatusCode.OK).json({ data: contract, error: null })
  }

  getByEmployeeId = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract[]>>) => {
    const includeInactive = req.query.includeInactive === "true"
    const contracts = await this.service.getByEmployeeId(
      String(req.params.employeeId),
      includeInactive,
    )
    res.status(HttpStatusCode.OK).json({ data: contracts, error: null })
  }

  getExpiring = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract[]>>) => {
    const days = Number(req.query.days) || 30
    const contracts = await this.service.getExpiringContracts(days)
    res.status(HttpStatusCode.OK).json({ data: contracts, error: null })
  }

  create = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract>>) => {
    const data = req.body as ICreateContractDto
    const actorId = req.user?.empId as string
    const contract = await this.service.createContract(data, actorId)
    res.status(HttpStatusCode.CREATED).json({ data: contract, error: null })
  }

  update = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract>>) => {
    const data = req.body as IUpdateContractDto
    const actorId = req.user?.empId as string
    const contract = await this.service.updateContract(String(req.params.id), data, actorId)
    res.status(HttpStatusCode.OK).json({ data: contract, error: null })
  }

  terminate = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract>>) => {
    const data = req.body as ITerminateContractDto
    const contract = await this.service.terminateContract(String(req.params.id), data)
    res.status(HttpStatusCode.OK).json({ data: contract, error: null })
  }

  renew = async (req: IAuthRequest, res: Response<IApiResponse<IEmployeeContract>>) => {
    const data = req.body as IRenewContractDto
    const actorId = req.user?.empId as string
    const contract = await this.service.renewContract(String(req.params.id), data, actorId)
    res.status(HttpStatusCode.OK).json({ data: contract, error: null })
  }

  delete = async (req: IAuthRequest, res: Response<IApiResponse<boolean>>) => {
    await this.service.deleteContract(String(req.params.id))
    res.status(HttpStatusCode.OK).json({ data: true, error: null })
  }
}
