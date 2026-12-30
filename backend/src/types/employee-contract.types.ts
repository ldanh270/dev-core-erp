import { IContractStatus, IContractType } from "@/configs/entities/employee-contract.config.ts"

/** Contract lifecycle status alias synchronized with `CONTRACT_STATUS`. */
export type ContractStatus = IContractStatus
export type ContractType = IContractType

export interface IEmployeeContract {
  id: string
  employeeId: string
  contractType: ContractType
  contractNumber: string
  title?: string | null
  signedDate?: string | null
  startDate: string
  endDate?: string | null
  trialEndDate?: string | null
  salary: number
  currency: string
  allowances?: IAllowanceItem[]
  attachments?: string[]
  status: ContractStatus
  terminationReason?: string | null
  terminationDate?: string | null
  probationSalary?: number | null
  probationSalaryRate?: number | null
  createdById: string
  updatedById?: string | null
  note?: string | null
  renewedFromId?: string | null
  createdAt: string
  updatedAt: string
}

export interface IAllowanceItem {
  type: string
  value: number
  isTaxable: boolean
}

export interface ICreateContractDto {
  employeeId: string
  contractType: ContractType
  contractNumber: string
  title?: string
  signedDate?: string
  startDate: string
  endDate?: string
  trialEndDate?: string
  salary: number
  currency?: string
  allowances?: IAllowanceItem[]
  attachments?: string[]
  probationSalary?: number
  probationSalaryRate?: number
  note?: string
}

export interface IUpdateContractDto {
  contractType?: ContractType
  contractNumber?: string
  title?: string
  signedDate?: string
  startDate?: string
  endDate?: string
  trialEndDate?: string
  salary?: number
  currency?: string
  allowances?: IAllowanceItem[]
  attachments?: string[]
  probationSalary?: number
  probationSalaryRate?: number
  note?: string
  status?: ContractStatus
}

export interface ITerminateContractDto {
  terminationReason: string
  terminationDate?: string
}

export interface IRenewContractDto {
  newContract: ICreateContractDto
}

export interface IContractListQuery {
  employeeId?: string
  status?: ContractStatus
  type?: ContractType
  search?: string
  page?: number
  limit?: number
}

export interface IContractStatusStats {
  total: number
  DRAFT: number
  PENDING_SIGNATURE: number
  ACTIVE: number
  EXPIRED: number
  TERMINATED: number
  RENEWED: number
}

export interface IPaginatedContracts {
  data: IEmployeeContract[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
  stats: IContractStatusStats
}
