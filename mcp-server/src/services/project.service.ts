import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type {
  CreateProjectInput,
  CreateTaskInput,
  ListProjectsInput,
  ListSpentTimesInput,
  ListTasksInput,
  LogSpentTimeInput,
  UpdateProjectInput,
  UpdateSpentTimeInput,
  UpdateTaskInput,
} from "../schemas/project.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Proxies project, team membership, task, category, and spent-time operations to DevCore ERP.
 *
 * @layer Service
 */
export class ProjectService extends BaseApiService {
  // Projects

  /**
   * Lists projects visible to the authenticated user (all for Admin/GM, member-scoped otherwise).
   *
   * @param session - Active MCP session.
   * @param params - Optional pagination, keyword search, status, and sort criteria.
   * @returns Paginated project collection payload.
   * @throws {Error} When the query fails.
   */
  public async listProjects(session: ISessionData, params?: ListProjectsInput) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.BASE, {
        params,
      })
      return res.data
    }, "Failed to fetch projects")
  }

  /**
   * Fetches full details of a single project by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Project CUID.
   * @returns Project detail payload.
   * @throws {Error} When the project does not exist or caller lacks visibility.
   */
  public async getProject(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.BY_ID(id))
      return res.data
    }, "Failed to fetch project")
  }

  /**
   * Creates a new project record (Admin / General Manager).
   *
   * @param session - Active MCP session.
   * @param data - Project name, tech stack, and optional timeline/policy metadata.
   * @returns Created project payload.
   * @throws {Error} When validation or authorization fails.
   */
  public async createProject(session: ISessionData, data: CreateProjectInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.BASE,
        data,
      )
      return res.data
    }, "Failed to create project")
  }

  /**
   * Partially updates project attributes, status, or assigned team leader.
   *
   * @param session - Active MCP session.
   * @param id - Project CUID.
   * @param data - Partial project update payload.
   * @returns Updated project payload.
   * @throws {Error} When unauthorized or update validation fails.
   */
  public async updateProject(session: ISessionData, id: string, data: UpdateProjectInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.BY_ID(id),
        data,
      )
      return res.data
    }, "Failed to update project")
  }

  /**
   * Deletes a project by CUID (Admin / General Manager).
   *
   * @param session - Active MCP session.
   * @param id - Project CUID.
   * @returns Deletion confirmation payload.
   * @throws {Error} When unauthorized or deletion fails.
   */
  public async deleteProject(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.BY_ID(id),
      )
      return res.data
    }, "Failed to delete project")
  }

  /**
   * Lists employees assigned as members of a project.
   *
   * @param session - Active MCP session.
   * @param id - Project CUID.
   * @returns Project member collection payload.
   * @throws {Error} When the project is missing or lookup fails.
   */
  public async getProjectMembers(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.MEMBERS(id),
      )
      return res.data
    }, "Failed to fetch project members")
  }

  /**
   * Adds an employee to a project team.
   *
   * @param session - Active MCP session.
   * @param projectId - Target project CUID.
   * @param employeeId - Employee CUID to enroll.
   * @returns Membership confirmation payload.
   * @throws {Error} When unauthorized or membership already exists.
   */
  public async addProjectMember(session: ISessionData, projectId: string, employeeId: string) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.MEMBERS(projectId),
        { employeeId },
      )
      return res.data
    }, "Failed to add project member")
  }

  /**
   * Removes an employee from a project team.
   *
   * @param session - Active MCP session.
   * @param projectId - Target project CUID.
   * @param employeeId - Employee CUID to remove.
   * @returns Removal confirmation payload.
   * @throws {Error} When unauthorized or membership does not exist.
   */
  public async removeProjectMember(session: ISessionData, projectId: string, employeeId: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.MEMBER_BY_ID(projectId, employeeId),
      )
      return res.data
    }, "Failed to remove project member")
  }

  // Tasks

  /**
   * Retrieves a paginated, filtered list of tasks across accessible projects.
   *
   * @param session - Active MCP session.
   * @param params - Optional project, status, priority, tracker, assignee, and sort filters.
   * @returns Paginated task collection payload.
   * @throws {Error} When the task query fails.
   */
  public async listTasks(session: ISessionData, params?: ListTasksInput) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.TASKS, {
        params,
      })
      return res.data
    }, "Failed to fetch tasks")
  }

  /**
   * Fetches full details of a single task by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Task CUID.
   * @returns Task detail payload.
   * @throws {Error} When the task does not exist or caller lacks access.
   */
  public async getTask(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.TASK_BY_ID(id),
      )
      return res.data
    }, "Failed to fetch task")
  }

  /**
   * Creates a task inside a project subject to the project's `taskCreationPolicy`.
   *
   * @param session - Active MCP session.
   * @param data - Task title, project CUID, and optional workflow metadata.
   * @returns Created task payload.
   * @throws {Error} When validation or project policy check fails.
   */
  public async createTask(session: ISessionData, data: CreateTaskInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.TASKS,
        data,
      )
      return res.data
    }, "Failed to create task")
  }

  /**
   * Partially updates a task's status, assignee, schedule, estimate, or progress percentage.
   *
   * @param session - Active MCP session.
   * @param id - Task CUID.
   * @param data - Partial task updates.
   * @returns Updated task payload.
   * @throws {Error} When the task is missing or update validation fails.
   */
  public async updateTask(session: ISessionData, id: string, data: UpdateTaskInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.TASK_BY_ID(id),
        data,
      )
      return res.data
    }, "Failed to update task")
  }

  /**
   * Deletes a task by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Task CUID.
   * @returns Deletion confirmation payload.
   * @throws {Error} When unauthorized or deletion fails.
   */
  public async deleteTask(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.TASK_BY_ID(id),
      )
      return res.data
    }, "Failed to delete task")
  }

  // Categories

  /**
   * Lists custom task categories defined under a project.
   *
   * @param session - Active MCP session.
   * @param projectId - Project CUID.
   * @returns Category list payload.
   * @throws {Error} When the project is missing or lookup fails.
   */
  public async listCategories(session: ISessionData, projectId: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.CATEGORIES(projectId),
      )
      return res.data
    }, "Failed to fetch categories")
  }

  /**
   * Creates a named task category within a project.
   *
   * @param session - Active MCP session.
   * @param projectId - Project CUID.
   * @param name - Category label (1-50 characters).
   * @returns Created category payload.
   * @throws {Error} When category name conflicts or caller is unauthorized.
   */
  public async createCategory(session: ISessionData, projectId: string, name: string) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.CATEGORIES(projectId),
        { name },
      )
      return res.data
    }, "Failed to create category")
  }

  /**
   * Renames an existing task category within a project.
   *
   * @param session - Active MCP session.
   * @param projectId - Project CUID.
   * @param categoryId - Category CUID to rename.
   * @param name - Replacement category label.
   * @returns Updated category payload.
   * @throws {Error} When the category is missing or update fails.
   */
  public async updateCategory(
    session: ISessionData,
    projectId: string,
    categoryId: string,
    name: string,
  ) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.CATEGORY_BY_ID(projectId, categoryId),
        { name },
      )
      return res.data
    }, "Failed to update category")
  }

  /**
   * Deletes a task category from a project.
   *
   * @param session - Active MCP session.
   * @param projectId - Project CUID.
   * @param categoryId - Category CUID to delete.
   * @returns Deletion confirmation payload.
   * @throws {Error} When unauthorized or deletion fails.
   */
  public async deleteCategory(session: ISessionData, projectId: string, categoryId: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.CATEGORY_BY_ID(projectId, categoryId),
      )
      return res.data
    }, "Failed to delete category")
  }

  // Spent Times

  /**
   * Lists logged work-hour entries with optional task, employee, project, and date-range filters.
   *
   * @param session - Active MCP session.
   * @param params - Optional spent-time query filters.
   * @returns Spent-time collection payload.
   * @throws {Error} When the query fails.
   */
  public async listSpentTimes(session: ISessionData, params?: ListSpentTimesInput) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.SPENT_TIMES,
        { params },
      )
      return res.data
    }, "Failed to fetch spent times")
  }

  /**
   * Fetches a single spent-time entry by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Spent-time entry CUID.
   * @returns Spent-time detail payload.
   * @throws {Error} When the entry does not exist or lookup fails.
   */
  public async getSpentTime(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.SPENT_TIME_BY_ID(id),
      )
      return res.data
    }, "Failed to fetch spent time")
  }

  /**
   * Logs work hours against a task for an employee.
   *
   * @param session - Active MCP session.
   * @param data - Task ID, ISO date, hours (`0.01-24`), activity, and optional comment.
   * @returns Created spent-time record payload.
   * @throws {Error} When validation or task membership check fails.
   */
  public async logSpentTime(session: ISessionData, data: LogSpentTimeInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.SPENT_TIMES,
        data,
      )
      return res.data
    }, "Failed to log spent time")
  }

  /**
   * Updates an existing spent-time entry by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Spent-time entry CUID.
   * @param data - Partial spent-time fields to update.
   * @returns Updated spent-time record payload.
   * @throws {Error} When unauthorized or validation fails.
   */
  public async updateSpentTime(session: ISessionData, id: string, data: UpdateSpentTimeInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.SPENT_TIME_BY_ID(id),
        data,
      )
      return res.data
    }, "Failed to update spent time")
  }

  /**
   * Deletes a logged spent-time entry by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Spent-time entry CUID.
   * @returns Deletion confirmation payload.
   * @throws {Error} When unauthorized or deletion fails.
   */
  public async deleteSpentTime(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROJECTS.SPENT_TIME_BY_ID(id),
      )
      return res.data
    }, "Failed to delete spent time")
  }
}

/** Shared project service instance for MCP project, task, and spent-time tools. */
export const projectService = new ProjectService()
