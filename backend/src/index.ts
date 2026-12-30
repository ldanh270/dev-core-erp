import "@/configs/system/env.ts"
import { ErrorCode } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { PORT, validateStartupEnv } from "@/configs/system/server.config.ts"
import { initAttendanceCron } from "@/libs/attendance-cron.ts"
import { initCapacityCopilotCron } from "@/libs/capacity-copilot-cron.ts"
import { attachChatSocket } from "@/libs/chat-socket.ts"
import { checkDatabaseHealth, connectDB, disconnectDB } from "@/libs/database.ts"
import { initCronJobs } from "@/libs/payroll-cron.ts"
import { initWeeklyScheduleCron } from "@/libs/weekly-schedule-cron.ts"
import { cors } from "@/middlewares/cors.middleware.ts"
import { globalErrorHandler } from "@/middlewares/error.middleware.ts"
import { requestContextMiddleware } from "@/middlewares/request-context.middleware.ts"
import applicationRoutes from "@/routes/application.route.ts"
import approvalRoutes from "@/routes/approval.route.ts"
import attendanceRoutes from "@/routes/attendance.route.ts"
import auditRoutes from "@/routes/audit.route.ts"
import authRoutes from "@/routes/auth.route.ts"
import capacityCopilotRoutes from "@/routes/capacity-copilot.route.ts"
import chatRoutes, { chatService } from "@/routes/chat.route.ts"
import customQueryRoutes from "@/routes/custom-query.route.ts"
import debugRoutes from "@/routes/debug.route.ts"
import employeeContractRoutes from "@/routes/employee-contract.route.ts"
import employeeSalaryConfigRoutes from "@/routes/employee-salary-config.route.ts"
import employeeRoutes from "@/routes/employee.route.ts"
import holidayRoutes from "@/routes/holiday.route.ts"
import leaveBalanceRoutes from "@/routes/leave-balance.route.ts"
import notificationRoutes from "@/routes/notification.route.ts"
import partTimeAvailabilityRoutes from "@/routes/part-time-availability.route.ts"
import payrollAdjustmentRoutes from "@/routes/payroll-adjustment.route.ts"
import payrollRoutes from "@/routes/payroll.route.ts"
import payslipTemplateRoutes from "@/routes/payslip-template.route.ts"
import permissionRoutes from "@/routes/permission.route.ts"
import positionRoutes from "@/routes/position.route.ts"
import profileRoutes from "@/routes/profile.route.ts"
import projectRoutes from "@/routes/project.route.ts"
import recruitmentRoutes from "@/routes/recruitment.route.ts"
import regimeCategoryRoutes from "@/routes/regime-category.route.ts"
import roleRoutes from "@/routes/role.route.ts"
import salaryAdvanceRoutes from "@/routes/salary-advance.route.ts"
import salaryComponentRoutes from "@/routes/salary-component.route.ts"
import scheduleRoutes from "@/routes/schedule.route.ts"
import securityRoutes from "@/routes/security.route.ts"
import shiftChangeRequestRoutes from "@/routes/shift-change-request.route.ts"
import shiftRoutes from "@/routes/shift.route.ts"
import spentTimeRoutes from "@/routes/spent-time.route.ts"
import taskEstimateAiRoutes from "@/routes/task-estimate-ai.route.ts"
import taskRoutes from "@/routes/task.route.ts"
import weeklyScheduleTemplateRoutes from "@/routes/weekly-schedule-template.route.ts"
import { logger } from "@/utils/logger.util.ts"
import {
  assertNoLegacyStaticRoleReferences,
  bootstrapAdmin,
} from "@/utils/startup-assertion.util.ts"

import cookieParser from "cookie-parser"
import express from "express"
import { createServer } from "node:http"

/** Maximum time (ms) to wait for graceful drain before forcing process exit. */
const SHUTDOWN_TIMEOUT_MS = 10_000
/** Service identifier reported by `/health` and `/ready` endpoints. */
const SERVICE_NAME = "devcore-backend"

/**
 * Server configurations
 */
validateStartupEnv()
const app = express()
const httpServer = createServer(app)

// Production traffic reaches Express through the single Caddy reverse-proxy hop.
// This lets express-rate-limit derive the client IP from X-Forwarded-For safely.
app.set("trust proxy", 1)

/**
 * Middleware
 */

app.use(requestContextMiddleware)
app.use(cookieParser())
app.use(cors)
app.use(express.json())

/**
 * Main routers
 */

// Public routes
app.get("/", async (req, res) =>
  res.status(HttpStatusCode.OK).json({ message: "Connect to server successfully" }),
)

app.get("/health", (_req, res) =>
  res.status(HttpStatusCode.OK).json({ status: "ok", service: SERVICE_NAME }),
)

app.get("/ready", async (_req, res) => {
  const isDbReady = await checkDatabaseHealth()
  if (!isDbReady) {
    return res.status(HttpStatusCode.SERVICE_UNAVAILABLE).json({
      status: "unavailable",
      service: SERVICE_NAME,
    })
  }
  return res.status(HttpStatusCode.OK).json({ status: "ready", service: SERVICE_NAME })
})

app.use("/api/auth", authRoutes)
app.use("/api/security", securityRoutes)
app.use("/api/employees", employeeRoutes)
app.use("/api/employee-contracts", employeeContractRoutes)
app.use("/api/profile", profileRoutes)

// Attendance & Scheduling routes
app.use("/api/shifts", shiftRoutes)
app.use("/api/schedules", scheduleRoutes)
app.use("/api/attendance", attendanceRoutes)
app.use("/api/applications", applicationRoutes)
app.use("/api/leaves", leaveBalanceRoutes)
app.use("/api/shift-change-requests", shiftChangeRequestRoutes)
app.use("/api/holidays", holidayRoutes)
app.use("/api/regime-categories", regimeCategoryRoutes)
app.use("/api/weekly-schedule-templates", weeklyScheduleTemplateRoutes)
// PT weekly availability — separate from full-time shift templates; employee declares, admin assigns.
app.use("/api/part-time-availabilities", partTimeAvailabilityRoutes)
app.use("/api/approvals", approvalRoutes)

// Recruitment routes
app.use("/api/recruitment", recruitmentRoutes)

// Payroll routes
app.use("/api/salary-components", salaryComponentRoutes)
app.use("/api/payslip-templates", payslipTemplateRoutes)
app.use("/api/employees", employeeSalaryConfigRoutes)
app.use("/api/payrolls", payrollRoutes)
app.use("/api/payroll-adjustments", payrollAdjustmentRoutes)
app.use("/api/salary-advances", salaryAdvanceRoutes)

// Private routes
app.use("/api/projects", projectRoutes)
app.use("/api/tasks", taskRoutes)
app.use("/api/task-estimate-ai", taskEstimateAiRoutes)
app.use("/api/capacity-copilot", capacityCopilotRoutes)
app.use("/api/permissions", permissionRoutes)
app.use("/api/roles", roleRoutes)
app.use("/api/positions", positionRoutes)
app.use("/api", auditRoutes)
app.use("/api/spent-times", spentTimeRoutes)
app.use("/api/custom-queries", customQueryRoutes)
app.use("/api/notifications", notificationRoutes)
app.use("/api/chat", chatRoutes)
app.use("/api/debug", debugRoutes)

// 404 handler using standardized failure envelope
app.use((_req, res) => {
  res.status(HttpStatusCode.NOT_FOUND).json({
    data: null,
    error: {
      code: ErrorCode.NOT_FOUND,
      message: "Route not found",
    },
  })
})

// Global error
app.use(globalErrorHandler)

let activeSocketServer: ReturnType<typeof attachChatSocket> | null = null
let isShuttingDown = false

/**
 * Drains active HTTP/Socket.IO connections and closes the database pool cleanly on termination signals.
 *
 * @param signal - POSIX termination signal (`SIGTERM` or `SIGINT`).
 */
const shutdownGracefully = async (signal: string): Promise<void> => {
  if (isShuttingDown) return
  isShuttingDown = true
  logger.info(`Received ${signal}; shutting down gracefully...`)

  const forceTimer = setTimeout(() => {
    logger.error("Graceful shutdown timed out; forcing exit.")
    process.exit(1)
  }, SHUTDOWN_TIMEOUT_MS)
  forceTimer.unref()

  try {
    if (activeSocketServer) {
      await new Promise<void>((resolve) => {
        activeSocketServer?.close(() => {
          resolve()
        })
      })
    }
    await new Promise<void>((resolve, reject) => {
      httpServer.close((err) => {
        if (err) {
          reject(err)
          return
        }
        resolve()
      })
    })
    await disconnectDB()
    logger.info("Graceful shutdown completed.")
    process.exit(0)
  } catch (error) {
    logger.error("Error during graceful shutdown:", error)
    process.exit(1)
  }
}

process.on("SIGTERM", () => {
  void shutdownGracefully("SIGTERM")
})
process.on("SIGINT", () => {
  void shutdownGracefully("SIGINT")
})

/**
 * Must connect to database successfully before start server
 */
void connectDB()
  .then(async () => {
    const skipAssert = process.env.SKIP_ADMIN_ASSERT === "true" || process.env.NODE_ENV === "test"
    assertNoLegacyStaticRoleReferences(skipAssert)

    // Ensure fail-safe administrator exists
    await bootstrapAdmin()

    activeSocketServer = attachChatSocket(httpServer, chatService)
    httpServer.listen(PORT, () => {
      logger.info(`Server started on port ${PORT}`)
      initCronJobs()
      initWeeklyScheduleCron()
      initAttendanceCron()
      // Capacity Copilot refreshes weekly forecasts in the background; UI reads advisory results.
      initCapacityCopilotCron()
    })
  })
  .catch((error) => {
    logger.error("Failed to start server:", error)
    process.exit(1)
  })
