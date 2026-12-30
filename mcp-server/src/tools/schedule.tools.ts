import { z } from "zod"

import { mcpServer } from "../mcp.js"
import { scheduleService } from "../services/schedule.service.js"
import { requireSession } from "../utils/session-guard.js"
import { buildError, buildSuccess, extractErrorMessage } from "../utils/tool-response.js"

/**
 * Registers shift schedule querying, assignment, override, generation, and settings MCP tools.
 */
export const registerScheduleTools = (): void => {
  mcpServer.tool(
    "schedule_get_mine",
    "Get your own shift schedule.",
    {
      sessionId: z.string().describe("Active session ID"),
    },
    async ({ sessionId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await scheduleService.getMySchedule(session)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch my schedule", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "schedule_list_mine",
    "List all your historical and future schedules.",
    {
      sessionId: z.string().describe("Active session ID"),
    },
    async ({ sessionId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await scheduleService.listMySchedules(session)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to list my schedules", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "schedule_get_employee",
    "Get schedule for a specific employee. Restricted to Admin, HR Manager, GM.",
    {
      sessionId: z.string().describe("Active session ID"),
      employeeId: z.string().describe("Employee ID"),
    },
    async ({ sessionId, employeeId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await scheduleService.getEmployeeSchedule(session, employeeId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch employee schedule", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "schedule_list_employee",
    "List all historical and future schedules for a specific employee.",
    {
      sessionId: z.string().describe("Active session ID"),
      employeeId: z.string().describe("Employee ID"),
    },
    async ({ sessionId, employeeId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await scheduleService.listEmployeeSchedules(session, employeeId)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to list employee schedules", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "schedule_assign",
    "Manually assign a schedule to employees for a specific date range.",
    {
      sessionId: z.string().describe("Active session ID"),
      employeeIds: z.array(z.string()).describe("Array of employee IDs"),
      shiftId: z.string().describe("Shift ID to assign"),
      startDate: z.string().describe("Start date (YYYY-MM-DD)"),
      endDate: z.string().describe("End date (YYYY-MM-DD)"),
    },
    async ({ sessionId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await scheduleService.assign(session, payload)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to assign schedule", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "schedule_override",
    "Override a single day's shift for an employee.",
    {
      sessionId: z.string().describe("Active session ID"),
      employeeId: z.string().describe("Employee ID"),
      date: z.string().describe("Date to override (YYYY-MM-DD)"),
      shiftId: z.string().describe("New Shift ID"),
      note: z.string().optional().describe("Note for override"),
    },
    async ({ sessionId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await scheduleService.override(session, payload)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to override shift", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "schedule_generate_preview",
    "Preview the generated schedules based on weekly templates.",
    {
      sessionId: z.string().describe("Active session ID"),
      startDate: z.string().describe("Start date (YYYY-MM-DD)"),
      endDate: z.string().describe("End date (YYYY-MM-DD)"),
    },
    async ({ sessionId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await scheduleService.previewGenerate(session, payload)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to preview generated schedule", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "schedule_generate",
    "Generate schedules for all employees based on their assigned weekly templates.",
    {
      sessionId: z.string().describe("Active session ID"),
      startDate: z.string().describe("Start date (YYYY-MM-DD)"),
      endDate: z.string().describe("End date (YYYY-MM-DD)"),
    },
    async ({ sessionId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await scheduleService.generate(session, payload)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to generate schedule", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "schedule_get_settings",
    "Get auto-generation settings for schedules.",
    {
      sessionId: z.string().describe("Active session ID"),
    },
    async ({ sessionId }) => {
      try {
        const session = requireSession(sessionId)
        const data = await scheduleService.getSettings(session)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to fetch schedule settings", extractErrorMessage(error))
      }
    },
  )

  mcpServer.tool(
    "schedule_update_settings",
    "Update auto-generation settings for schedules.",
    {
      sessionId: z.string().describe("Active session ID"),
      triggerDayOfWeek: z
        .number()
        .int()
        .min(0)
        .max(6)
        .describe("Day of week to trigger (0=Sun, 6=Sat)"),
      triggerHour: z.number().int().min(0).max(23).optional(),
      triggerMinute: z.number().int().min(0).max(59).optional(),
    },
    async ({ sessionId, ...payload }) => {
      try {
        const session = requireSession(sessionId)
        const data = await scheduleService.updateSettings(session, payload)
        return buildSuccess(data)
      } catch (error: unknown) {
        return buildError("Failed to update schedule settings", extractErrorMessage(error))
      }
    },
  )
}
