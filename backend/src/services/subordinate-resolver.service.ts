import { MAX_MANAGER_HIERARCHY_DEPTH } from "@/configs/entities/employee.config.ts"
import { PROJECT_STATUS } from "@/configs/entities/project.config.ts"
import { prisma } from "@/libs/database.ts"

import type { PrismaClient } from "@prisma/client"

/**
 * Contract for resolving employees managed by a given leader across org hierarchy and active projects.
 */
export interface ISubordinateResolver {
  /**
   * Resolves unique active employee IDs reporting to `managerId` via direct/indirect `Employee.managerId`
   * or active project leadership (`Project.teamLeaderId`), excluding `managerId` itself.
   */
  getSubordinateIds(managerId: string): Promise<string[]>

  /**
   * Checks whether `targetEmployeeId` is managed by `managerId` (or equals `managerId` when `includeSelf` is set).
   */
  isSubordinate(
    managerId: string,
    targetEmployeeId: string,
    options?: { includeSelf?: boolean },
  ): Promise<boolean>
}

/**
 * Resolves subordinate employee IDs by uniting recursive `Employee.managerId` trees
 * with active `ProjectMember` assignments led by `Project.teamLeaderId`.
 *
 * @layer Service
 */
export class SubordinateResolverService implements ISubordinateResolver {
  constructor(private readonly db: PrismaClient = prisma) {}

  /**
   * Queries both the bounded recursive reporting hierarchy and active led projects in parallel.
   *
   * @param managerId - CUID of the manager/leader employee.
   * @returns Deduplicated list of subordinate employee CUIDs.
   */
  async getSubordinateIds(managerId: string): Promise<string[]> {
    const [orgSubordinates, ledProjects] = await Promise.all([
      this.db.$queryRaw<Array<{ id: string }>>`
        WITH RECURSIVE subordinates_tree AS (
          SELECT e."id", 1 AS depth
          FROM "Employee" e
          WHERE e."managerId" = ${managerId}
            AND e."deletedAt" IS NULL
            AND e."id" <> ${managerId}
          UNION
          SELECT child."id", st.depth + 1
          FROM "Employee" child
          INNER JOIN subordinates_tree st ON child."managerId" = st."id"
          WHERE child."deletedAt" IS NULL
            AND child."id" <> ${managerId}
            AND st.depth < ${MAX_MANAGER_HIERARCHY_DEPTH}
        )
        SELECT DISTINCT "id" FROM subordinates_tree
      `,
      this.db.project.findMany({
        where: {
          teamLeaderId: managerId,
          status: PROJECT_STATUS.ACTIVE,
        },
        select: {
          members: {
            where: { removedAt: null },
            select: { employeeId: true },
          },
        },
      }),
    ])

    const ids = new Set<string>()
    for (const row of orgSubordinates) {
      if (row.id !== managerId) {
        ids.add(row.id)
      }
    }
    for (const proj of ledProjects) {
      for (const member of proj.members) {
        if (member.employeeId !== managerId) {
          ids.add(member.employeeId)
        }
      }
    }
    return [...ids]
  }

  /**
   * Checks whether `targetEmployeeId` falls under `managerId`'s subordinate scope.
   *
   * @param managerId - CUID of the manager/leader employee.
   * @param targetEmployeeId - CUID of the target employee being accessed.
   * @param options - Optional `includeSelf` flag allowing self-access within subordinate views.
   * @returns `true` if `targetEmployeeId` is in scope.
   */
  async isSubordinate(
    managerId: string,
    targetEmployeeId: string,
    options?: { includeSelf?: boolean },
  ): Promise<boolean> {
    if (options?.includeSelf && managerId === targetEmployeeId) {
      return true
    }
    if (managerId === targetEmployeeId) {
      return false
    }
    const subordinateIds = await this.getSubordinateIds(managerId)
    return subordinateIds.includes(targetEmployeeId)
  }
}

export const subordinateResolver = new SubordinateResolverService(prisma)
