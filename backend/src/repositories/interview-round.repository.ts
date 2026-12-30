import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { prisma } from "@/libs/database.ts"
import type {
  ICreateInterviewRoundInput,
  IUpdateInterviewRoundInput,
} from "@/types/recruitment.types.ts"
import { AppError } from "@/utils/error.util.ts"

import { $Enums, Prisma, type PrismaClient } from "@prisma/client"

/**
 * Prisma-backed repository for recruitment interview rounds, scheduling, and completion updates.
 *
 * @pattern Repository
 * @layer Repository
 */
export class PrismaInterviewRoundRepository {
  constructor(private readonly db: PrismaClient = prisma) {}

  async create(data: ICreateInterviewRoundInput): Promise<{ id: string }> {
    return this.db.interviewRound.create({
      data: {
        applicationId: data.applicationId,
        roundNumber: data.roundNumber,
        title: data.title,
        format: data.format ?? "VIDEO_CALL",
        scheduledAt: new Date(data.scheduledAt),
        durationMinutes: data.durationMinutes ?? 60,
        location: data.location,
        meetingLink: data.meetingLink,
        interviewerIds: data.interviewerIds,
        status: "SCHEDULED",
      },
      select: { id: true },
    })
  }

  async createAndStart(data: ICreateInterviewRoundInput) {
    return this.db.$transaction(async (tx) => {
      const application = await tx.recruitmentApplication.findUnique({
        where: { id: data.applicationId },
        select: { id: true, status: true },
      })
      if (!application) {
        throw new AppError("Application not found", HttpStatusCode.NOT_FOUND, ErrorLayer.REPOSITORY)
      }

      const interview = await tx.interviewRound.create({
        data: {
          applicationId: data.applicationId,
          roundNumber: data.roundNumber,
          title: data.title,
          format: data.format ?? "VIDEO_CALL",
          scheduledAt: new Date(data.scheduledAt),
          durationMinutes: data.durationMinutes ?? 60,
          location: data.location,
          meetingLink: data.meetingLink,
          interviewerIds: data.interviewerIds,
          status: "SCHEDULED",
        },
        select: { id: true },
      })

      await tx.recruitmentApplication.update({
        where: { id: application.id },
        data: { status: "INTERVIEWING" },
      })

      return interview
    })
  }

  async findById(id: string) {
    return this.db.interviewRound.findUnique({
      where: { id },
      include: {
        application: {
          include: {
            candidate: { select: { id: true, fullName: true, email: true, phone: true } },
            requisition: { select: { id: true, title: true } },
          },
        },
        scorecards: {
          include: {
            evaluator: { select: { id: true, fullName: true } },
          },
        },
      },
    })
  }

  async listByApplication(applicationId: string) {
    return this.db.interviewRound.findMany({
      where: { applicationId },
      orderBy: { roundNumber: "asc" },
      include: {
        scorecards: {
          include: {
            evaluator: { select: { id: true, fullName: true } },
          },
        },
      },
    })
  }

  async update(id: string, data: IUpdateInterviewRoundInput) {
    const updateData: Prisma.InterviewRoundUpdateInput = {}

    if (data.title !== undefined) updateData.title = data.title
    if (data.format !== undefined) updateData.format = data.format
    if (data.scheduledAt !== undefined) updateData.scheduledAt = new Date(data.scheduledAt)
    if (data.durationMinutes !== undefined) updateData.durationMinutes = data.durationMinutes
    if (data.location !== undefined) updateData.location = data.location
    if (data.meetingLink !== undefined) updateData.meetingLink = data.meetingLink
    if (data.interviewerIds !== undefined) updateData.interviewerIds = data.interviewerIds
    if (data.status !== undefined) updateData.status = data.status
    if (data.result !== undefined) updateData.result = data.result as $Enums.InterviewResult
    if (data.feedback !== undefined) updateData.feedback = data.feedback

    return this.db.interviewRound.update({
      where: { id },
      data: updateData,
    })
  }

  async markCompleted(id: string, result?: string, feedback?: string) {
    return this.db.interviewRound.update({
      where: { id },
      data: {
        status: "COMPLETED",
        result: (result ?? "pending") as $Enums.InterviewResult,
        feedback,
      },
      include: {
        application: {
          include: {
            candidate: { select: { id: true, fullName: true, email: true } },
          },
        },
        scorecards: {
          include: {
            evaluator: { select: { id: true, fullName: true } },
          },
        },
      },
    })
  }

  async markCompletedAndTransition(id: string, result?: string, feedback?: string) {
    return this.db.$transaction(async (tx) => {
      const existing = await tx.interviewRound.findUnique({
        where: { id },
        select: { id: true, applicationId: true, roundNumber: true, status: true },
      })
      if (!existing) {
        throw new AppError(
          "Interview round not found",
          HttpStatusCode.NOT_FOUND,
          ErrorLayer.REPOSITORY,
        )
      }

      const nextStatus =
        result === "FAIL"
          ? "REJECTED"
          : result === "PASS"
            ? (await tx.interviewRound.count({
                where: {
                  applicationId: existing.applicationId,
                  roundNumber: { gt: existing.roundNumber },
                },
              })) > 0
              ? "INTERVIEWING"
              : "FINAL_REVIEW"
            : undefined

      const interview = await tx.interviewRound.update({
        where: { id },
        data: {
          status: "COMPLETED",
          result: (result ?? "PENDING") as $Enums.InterviewResult,
          feedback,
        },
        include: {
          application: {
            include: {
              candidate: { select: { id: true, fullName: true, email: true } },
            },
          },
          scorecards: {
            include: {
              evaluator: { select: { id: true, fullName: true } },
            },
          },
        },
      })

      if (nextStatus) {
        await tx.recruitmentApplication.update({
          where: { id: existing.applicationId },
          data: {
            status: nextStatus,
            ...(nextStatus === "REJECTED" ? { rejectReason: "Failed interview" } : {}),
          },
        })
      }

      return interview
    })
  }

  async cancel(id: string) {
    return this.db.interviewRound.update({
      where: { id },
      data: { status: "CANCELLED" },
    })
  }

  async markNoShow(id: string) {
    return this.db.interviewRound.update({
      where: { id },
      data: { status: "NO_SHOW", result: "NO_SHOW" },
    })
  }

  async delete(id: string) {
    return this.db.interviewRound.delete({ where: { id } })
  }

  /**
   * Lists upcoming interview rounds, optionally scoped to a specific interviewer and day horizon.
   * Caps result size at 200 rows and filters out soft-deleted interviewer profiles.
   *
   * @param interviewerId - Optional employee CUID to filter rounds assigned to that interviewer.
   * @param days - Optional positive lookahead window in days from now.
   * @returns Ordered list of upcoming interview rounds hydrated with active interviewer metadata.
   */
  async getUpcoming(interviewerId?: string, days?: number) {
    const where: Prisma.InterviewRoundWhereInput = {}
    if (interviewerId) {
      where.interviewerIds = { has: interviewerId }
    }
    if (typeof days === "number" && Number.isFinite(days) && days > 0) {
      const now = new Date()
      const endDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
      where.scheduledAt = { gte: now, lte: endDate }
    }

    const rounds = await this.db.interviewRound.findMany({
      where,
      take: 200,
      include: {
        application: {
          include: {
            candidate: {
              select: { id: true, fullName: true, email: true, phone: true, avatarUrl: true },
            },
            requisition: { select: { id: true, title: true } },
          },
        },
        scorecards: {
          include: {
            evaluator: { select: { id: true, fullName: true } },
          },
        },
      },
      orderBy: { scheduledAt: "asc" },
    })

    const allInterviewerIds = rounds.flatMap((r) => r.interviewerIds || [])
    if (allInterviewerIds.length > 0) {
      const employees = await this.db.employee.findMany({
        where: { id: { in: allInterviewerIds }, deletedAt: null },
        select: { id: true, fullName: true, email: true },
      })
      const empMap = new Map(employees.map((e) => [e.id, e]))
      return rounds.map((r) => ({
        ...r,
        interviewers: (r.interviewerIds || [])
          .map((empId) => empMap.get(empId))
          .filter(Boolean) as Array<{ id: string; fullName: string; email: string }>,
      }))
    }

    return rounds
  }
}

export const interviewRoundRepository = new PrismaInterviewRoundRepository()
