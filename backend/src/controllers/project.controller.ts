import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  addProjectMemberSchema,
  createProjectSchema,
  listProjectsQuerySchema,
  updateProjectMemberSchema,
  updateProjectSchema,
} from "@/schemas/project.schema.ts"
import {
  IApiResponse,
  IGanttDataDto,
  IPaginatedProjectsDto,
  IProject,
  IProjectService,
} from "@/types"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { NotFoundError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * HTTP controller for project lifecycle, membership, and Gantt dataset endpoints.
 *
 * @layer Controller
 */
export class ProjectController {
  constructor(private readonly service: IProjectService) {}

  /** Lists paginated projects visible to the authenticated user. */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IPaginatedProjectsDto>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const query = listProjectsQuerySchema.parse(req.query)
    const result = await this.service.listProjects(query, actorId)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Fetches a single project by ID or throws `NotFoundError`. */
  getOne = async (req: IAuthRequest, res: Response<IApiResponse<IProject>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const project = await this.service.getProject(String(req.params.id), actorId)
    if (!project) {
      throw new NotFoundError("Project not found")
    }
    res.status(HttpStatusCode.OK).json({ data: project, error: null })
  }

  /** Creates a new project attributed to the authenticated user. */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IProject>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const data = createProjectSchema.parse(req.body) as Parameters<
      IProjectService["createProject"]
    >[0]
    const project = await this.service.createProject(data, actorId)
    res.status(HttpStatusCode.CREATED).json({ data: project, error: null })
  }

  /** Updates mutable metadata on an existing project or throws `NotFoundError`. */
  update = async (req: IAuthRequest, res: Response<IApiResponse<IProject>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const data = updateProjectSchema.parse(req.body) as Parameters<
      IProjectService["updateProject"]
    >[1]
    const project = await this.service.updateProject(String(req.params.id), data, actorId)
    if (!project) {
      throw new NotFoundError("Project not found")
    }
    res.status(HttpStatusCode.OK).json({ data: project, error: null })
  }

  /** Soft-deletes a project by ID when authorized. */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<null>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    await this.service.deleteProject(String(req.params.id), actorId)
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }

  /** Adds a member (including optional part-time `hourlyRate` and `workMode`) to a project. */
  addMember = async (req: IAuthRequest, res: Response<IApiResponse<null>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const { employeeId, hourlyRate, workMode, roleId } = addProjectMemberSchema.parse(req.body)
    await this.service.addMember(String(req.params.id), employeeId, actorId, {
      hourlyRate,
      workMode,
      roleId,
    })
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }

  /** Removes a member from a project. */
  removeMember = async (req: IAuthRequest, res: Response<IApiResponse<null>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    await this.service.removeMember(String(req.params.id), String(req.params.employeeId), actorId)
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }

  /** Updates a project member's role, part-time hourly rate, or work mode settings. */
  updateMember = async (req: IAuthRequest, res: Response<IApiResponse<null>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const body = updateProjectMemberSchema.parse(req.body)
    await this.service.updateMember(
      String(req.params.id),
      String(req.params.employeeId),
      actorId,
      body,
    )
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }

  /** Lists all members assigned to a project. */
  getMembers = async (req: IAuthRequest, res: Response<IApiResponse<unknown[]>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const members = await this.service.getMembers(String(req.params.id), actorId)
    res.status(HttpStatusCode.OK).json({ data: members, error: null })
  }

  /** Retrieves project tasks, members, and leave overlays structured for the Gantt view. */
  getGanttData = async (req: IAuthRequest, res: Response<IApiResponse<IGanttDataDto>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const ganttData = await this.service.getGanttData(String(req.params.id), actorId)
    res.status(HttpStatusCode.OK).json({ data: ganttData, error: null })
  }
}
