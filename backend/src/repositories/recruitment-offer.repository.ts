import { RECRUITMENT_OFFER_STATUS } from "@/configs/entities/recruitment.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { prisma } from "@/libs/database.ts"
import type {
  ICreateOfferInput,
  ICreateOfferVersionInput,
  IListOffersQuery,
} from "@/types/recruitment.types.ts"
import { AppError } from "@/utils/error.util.ts"

import {
  type BgcGroup,
  type EmployeeType,
  Prisma,
  type PrismaClient,
  type RecruitmentOfferStatus,
} from "@prisma/client"

/**
 * Prisma-backed repository managing recruitment job offers, revision versions,
 * atomic send/accept workflow transitions, and offer metrics.
 *
 * @pattern Repository
 * @layer Repository
 */
export class PrismaRecruitmentOfferRepository {
  constructor(private readonly db: PrismaClient = prisma) {}

  async create(data: ICreateOfferInput, createdById: string): Promise<{ id: string }> {
    return this.db.$transaction(async (tx) => {
      const application = await tx.recruitmentApplication.findUniqueOrThrow({
        where: { id: data.applicationId },
        select: { candidateId: true },
      })
      return tx.recruitmentOffer.create({
        data: {
          applicationId: data.applicationId,
          candidateId: application.candidateId,
          offeredSalary: new Prisma.Decimal(data.offeredSalary),
          currency: data.currency ?? "VND",
          startDate: new Date(data.startDate),
          endDate: data.endDate ? new Date(data.endDate) : undefined,
          trialEndDate: data.trialEndDate ? new Date(data.trialEndDate) : undefined,
          jobTitle: data.jobTitle,
          department: data.department,
          employmentType: data.employmentType as EmployeeType,
          benefits: (data.benefits ?? {}) as Prisma.InputJsonValue,
          notes: data.notes,
          createdById,
          status: "DRAFT",
          currentVersion: 1,
        },
        select: { id: true },
      })
    })
  }

  async findById(id: string) {
    return this.db.recruitmentOffer.findUnique({
      where: { id },
      include: {
        application: {
          include: {
            candidate: { select: { id: true, fullName: true, email: true, phone: true } },
            requisition: { select: { id: true, title: true, code: true, department: true } },
          },
        },
        candidate: { select: { id: true, fullName: true, email: true } },
        versions: {
          orderBy: { version: "desc" },
        },
        backgroundCheck: true,
        createdBy: { select: { id: true, fullName: true } },
      },
    })
  }

  async findByApplication(applicationId: string) {
    return this.db.recruitmentOffer.findMany({
      where: { applicationId },
      orderBy: { createdAt: "desc" },
      include: {
        versions: { orderBy: { version: "desc" } },
        backgroundCheck: true,
      },
    })
  }

  async list(query?: IListOffersQuery) {
    const { page = 1, pageSize = 20, status, search } = query ?? {}
    const skip = (page - 1) * pageSize

    const where: Prisma.RecruitmentOfferWhereInput = {}
    if (status) where.status = status as RecruitmentOfferStatus
    if (search) {
      where.OR = [
        { jobTitle: { contains: search, mode: "insensitive" } },
        { department: { contains: search, mode: "insensitive" } },
        { candidate: { fullName: { contains: search, mode: "insensitive" } } },
        { candidate: { email: { contains: search, mode: "insensitive" } } },
        { application: { candidate: { fullName: { contains: search, mode: "insensitive" } } } },
        { application: { requisition: { title: { contains: search, mode: "insensitive" } } } },
      ]
    }

    const [items, total] = await Promise.all([
      this.db.recruitmentOffer.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          application: {
            include: {
              candidate: { select: { id: true, fullName: true, email: true } },
              requisition: { select: { id: true, title: true } },
            },
          },
          candidate: { select: { id: true, fullName: true, email: true } },
          createdBy: { select: { id: true, fullName: true } },
        },
      }),
      this.db.recruitmentOffer.count({ where }),
    ])

    return { items, total, page, pageSize }
  }

  async update(id: string, data: Partial<ICreateOfferInput>) {
    const updateData: Prisma.RecruitmentOfferUpdateInput = {}

    if (data.offeredSalary !== undefined)
      updateData.offeredSalary = new Prisma.Decimal(data.offeredSalary)
    if (data.currency !== undefined) updateData.currency = data.currency
    if (data.startDate !== undefined) updateData.startDate = new Date(data.startDate)
    if (data.endDate !== undefined)
      updateData.endDate = data.endDate ? new Date(data.endDate) : undefined
    if (data.trialEndDate !== undefined)
      updateData.trialEndDate = data.trialEndDate ? new Date(data.trialEndDate) : undefined
    if (data.jobTitle !== undefined) updateData.jobTitle = data.jobTitle
    if (data.department !== undefined) updateData.department = data.department
    if (data.employmentType !== undefined)
      updateData.employmentType = data.employmentType as EmployeeType
    if (data.benefits !== undefined) updateData.benefits = data.benefits as Prisma.InputJsonValue
    if (data.notes !== undefined) updateData.notes = data.notes

    return this.db.recruitmentOffer.update({
      where: { id },
      data: updateData,
    })
  }

  async send(id: string) {
    return this.db.recruitmentOffer.update({
      where: { id },
      data: { status: "SENT", sentAt: new Date() },
      include: {
        candidate: { select: { id: true, fullName: true, email: true } },
        application: {
          include: {
            candidate: { select: { id: true, fullName: true, email: true } },
          },
        },
      },
    })
  }

  async sendAndTransition(id: string) {
    return this.db.$transaction(async (tx) => {
      const existing = await tx.recruitmentOffer.findUnique({
        where: { id },
        select: { applicationId: true, status: true },
      })
      if (!existing) {
        throw new AppError("Offer not found", HttpStatusCode.NOT_FOUND, ErrorLayer.REPOSITORY)
      }

      const updated = await tx.recruitmentOffer.updateMany({
        where: { id, status: "DRAFT" },
        data: { status: "SENT", sentAt: new Date() },
      })
      if (updated.count !== 1) {
        throw new AppError(
          "Only draft offers can be sent",
          HttpStatusCode.CONFLICT,
          ErrorLayer.REPOSITORY,
        )
      }

      await tx.recruitmentApplication.update({
        where: { id: existing.applicationId },
        data: { status: "OFFER_SENT" },
      })

      return tx.recruitmentOffer.findUniqueOrThrow({
        where: { id },
        include: {
          candidate: { select: { id: true, fullName: true, email: true } },
          application: {
            include: {
              candidate: { select: { id: true, fullName: true, email: true } },
            },
          },
        },
      })
    })
  }

  async accept(id: string, responseNote?: string) {
    return this.db.recruitmentOffer.update({
      where: { id },
      data: {
        status: "ACCEPTED",
        respondedAt: new Date(),
        responseNote,
      },
    })
  }

  async acceptAndCreateBackgroundCheck(
    id: string,
    responseNote: string | undefined,
    group: BgcGroup,
  ) {
    return this.db.$transaction(async (tx) => {
      const existing = await tx.recruitmentOffer.findUnique({
        where: { id },
        select: {
          applicationId: true,
          candidateId: true,
          status: true,
          application: { select: { candidateId: true } },
        },
      })
      if (!existing) {
        throw new AppError("Offer not found", HttpStatusCode.NOT_FOUND, ErrorLayer.REPOSITORY)
      }
      if (existing.status !== RECRUITMENT_OFFER_STATUS.SENT) {
        throw new AppError(
          "Only sent offers can be accepted",
          HttpStatusCode.CONFLICT,
          ErrorLayer.REPOSITORY,
        )
      }
      if (existing.candidateId !== existing.application.candidateId) {
        throw new AppError(
          "Offer candidate does not match application candidate",
          HttpStatusCode.CONFLICT,
          ErrorLayer.REPOSITORY,
        )
      }

      const offer = await tx.recruitmentOffer.update({
        where: { id },
        data: {
          status: "ACCEPTED",
          respondedAt: new Date(),
          responseNote,
        },
      })
      await tx.recruitmentApplication.update({
        where: { id: existing.applicationId },
        data: { status: "OFFER_ACCEPTED" },
      })
      await tx.backgroundCheck.create({
        data: {
          offerId: id,
          candidateId: existing.application.candidateId,
          group,
          status: "PENDING",
        },
      })

      return offer
    })
  }

  async decline(id: string, responseNote?: string) {
    return this.db.recruitmentOffer.update({
      where: { id },
      data: {
        status: "DECLINED",
        respondedAt: new Date(),
        responseNote,
      },
    })
  }

  async rescind(id: string, reason?: string) {
    return this.db.recruitmentOffer.update({
      where: { id },
      data: {
        status: "RESCINDED",
        notes: reason ? `${reason}\n[Rescinded]` : "[Rescinded]",
      },
    })
  }

  async expire(id: string) {
    return this.db.recruitmentOffer.update({
      where: { id },
      data: { status: "EXPIRED" },
    })
  }

  async createVersion(data: ICreateOfferVersionInput): Promise<{ id: string }> {
    const offer = await this.db.recruitmentOffer.findUnique({
      where: { id: data.offerId },
      select: { currentVersion: true, offeredSalary: true, startDate: true, endDate: true },
    })

    if (!offer) {
      throw new AppError("Offer not found", HttpStatusCode.NOT_FOUND, ErrorLayer.REPOSITORY)
    }

    const newVersion = (offer.currentVersion || 1) + 1

    // Create version record
    await this.db.offerVersion.create({
      data: {
        offerId: data.offerId,
        version: newVersion,
        salary: new Prisma.Decimal(data.salary),
        currency: data.currency ?? "VND",
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        changeReason: data.changeReason,
        notes: data.notes,
        createdById: "",
      },
    })

    // Update offer with new values and increment version
    return this.db.recruitmentOffer.update({
      where: { id: data.offerId },
      data: {
        offeredSalary: new Prisma.Decimal(data.salary),
        currency: data.currency ?? "VND",
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        currentVersion: newVersion,
      },
      select: { id: true },
    })
  }

  async getVersions(offerId: string) {
    return this.db.offerVersion.findMany({
      where: { offerId },
      orderBy: { version: "desc" },
    })
  }

  async delete(id: string) {
    return this.db.recruitmentOffer.delete({ where: { id } })
  }

  async getStats() {
    const [total, byStatus] = await Promise.all([
      this.db.recruitmentOffer.count(),
      this.db.recruitmentOffer.groupBy({
        by: ["status"],
        _count: { id: true },
      }),
    ])

    return {
      total,
      byStatus: byStatus.reduce(
        (acc, { status, _count }) => ({ ...acc, [status]: _count.id }),
        {} as Record<string, number>,
      ),
    }
  }
}

export const recruitmentOfferRepository = new PrismaRecruitmentOfferRepository()
