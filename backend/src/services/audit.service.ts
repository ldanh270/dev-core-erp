import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  IAuditLogQuery,
  IAuditRepository,
  IAuditService,
  IAuthorizationAuditLog,
  ICreateAuditLogDto,
  IPaginatedAuditLogsDto,
} from "@/types"
import { AppError } from "@/utils/error.util.ts"
import { logger } from "@/utils/logger.util.ts"

import { prisma } from "../libs/database.ts"
import { PrismaAuditRepository } from "../repositories/audit.repository.ts"

/**
 * Service implementation for managing audit logs, ensuring mutations are logged asynchronously.
 */
export class AuditService implements IAuditService {
  /**
   * Initializes the audit service with its repository dependency.
   */
  constructor(private readonly auditRepository: IAuditRepository) {}

  /**
   * Log an audit event. Non-blocking, best effort, never breaks business transactions.
   */
  async log(event: ICreateAuditLogDto): Promise<void> {
    setImmediate(() => {
      this.auditRepository.createLog(event).catch((err) => {
        logger.error("[AuditService] Non-blocking audit logging failed:", err)
      })
    })
  }

  /**
   * Retrieves a single audit log by its identifier.
   */
  async getLogById(id: string): Promise<IAuthorizationAuditLog | null> {
    const log = await this.auditRepository.findLogById(id)
    if (!log) {
      throw new AppError("Audit log not found", HttpStatusCode.NOT_FOUND, ErrorLayer.SERVICE)
    }
    return log
  }

  /**
   * Lists audit logs using pagination and filter criteria.
   */
  async listLogs(query: IAuditLogQuery): Promise<IPaginatedAuditLogsDto> {
    return this.auditRepository.listLogsPaginated(query)
  }

  /**
   * Lists audit logs associated with a specific employee.
   */
  async listLogsByEmployee(
    employeeId: string,
    query: Omit<IAuditLogQuery, "targetEmployeeId">,
  ): Promise<IPaginatedAuditLogsDto> {
    return this.auditRepository.listLogsByEmployeeId(employeeId, query)
  }

  /**
   * Lists audit logs associated with a specific role.
   */
  async listLogsByRole(
    roleId: string,
    query: Omit<IAuditLogQuery, "targetRoleId">,
  ): Promise<IPaginatedAuditLogsDto> {
    return this.auditRepository.listLogsByRoleId(roleId, query)
  }
}

export const auditService = new AuditService(new PrismaAuditRepository(prisma))
