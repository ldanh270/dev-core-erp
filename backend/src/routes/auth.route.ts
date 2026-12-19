import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { AUTH_RATE_LIMIT, ENVIRONMENT, ENV_ENVIRONMENT } from "@/configs/system/server.config.ts"
import { AuthController } from "@/controllers/auth.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"
import { PrismaAuthRepository } from "@/repositories/auth.repository.ts"
import { AuthService } from "@/services/auth.service.ts"

import express from "express"
import rateLimit from "express-rate-limit"

/**
 * Rate limiter protecting public authentication and password-recovery endpoints
 * against credential-stuffing and brute-force abuse.
 */
const authPublicLimiter = rateLimit({
  windowMs: AUTH_RATE_LIMIT.WINDOW_MS,
  max:
    ENV_ENVIRONMENT === ENVIRONMENT.PRODUCTION
      ? AUTH_RATE_LIMIT.MAX_ATTEMPTS_PROD
      : AUTH_RATE_LIMIT.MAX_ATTEMPTS_DEV,
  standardHeaders: true,
  legacyHeaders: false,
}) as unknown as express.RequestHandler

/**
 * authRoutes defines the API endpoints for authentication
 * Here we wire the concrete implementations together following the Dependency Injection pattern
 */
const authRoutes = express.Router()

// Instantiate the Repository (Data Access Layer)
const repository = new PrismaAuthRepository(prisma)

// Instantiate the Service and inject the Repository (Business Logic)
const service = new AuthService(repository)

// Instantiate the Controller and inject the Service (HTTP Adapter)
const controller = new AuthController(service)

/**
 * @route POST /api/auth/login
 * @desc Authenticate user and get token
 * @access Public
 */
authRoutes.post("/login", authPublicLimiter, controller.login)

/**
 * @route POST /api/auth/logout
 * @desc Log user logout activity
 * @access Private (Requires valid token)
 */
authRoutes.post("/logout", authenticate, controller.logout as express.RequestHandler)

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token in cookies
 */
authRoutes.post("/refresh", controller.refresh)

/**
 * GET /api/auth/me
 * Get current user information
 */
authRoutes.get("/me", authenticate, controller.getMe as express.RequestHandler)

/**
 * @route GET /api/auth/me/activity-logs
 * @desc Get personal activity logs for the authenticated user
 * @access Private (Requires valid token)
 */
authRoutes.get(
  "/me/activity-logs",
  authenticate,
  controller.listMyActivityLogs as express.RequestHandler,
)

authRoutes.get(
  "/me/activity-logs/:id",
  authenticate,
  controller.getMyActivityLogDetail as express.RequestHandler,
)

/**
 * @route POST /api/auth/change-password
 * @desc Change password for authenticated user
 * @access Private (Requires valid token)
 */
authRoutes.post(
  "/change-password",
  authenticate,
  controller.changePassword as express.RequestHandler,
)

/**
 * @route POST /api/auth/forgot-password
 * @desc Request a password reset email
 * @access Public
 */
authRoutes.post("/forgot-password", authPublicLimiter, controller.forgotPassword)

/**
 * @route POST /api/auth/validate-reset-token
 * @desc Validate a password reset token
 * @access Public
 */
authRoutes.post("/validate-reset-token", authPublicLimiter, controller.validateResetToken)

/**
 * @route POST /api/auth/reset-password
 * @desc Reset password using a valid token
 * @access Public
 */
authRoutes.post("/reset-password", authPublicLimiter, controller.resetPassword)

/**
 * @route GET /api/auth/activity-logs
 * @desc Get activity logs with filters
 * @access Private (security.read permission)
 */
authRoutes.get(
  "/activity-logs",
  authenticate,
  requirePermission(PERMISSION_CODE.SECURITY_READ),
  controller.listActivityLogs as express.RequestHandler,
)

/**
 * @route GET /api/auth/activity-logs/:id
 * @desc Get activity log detail
 * @access Private (security.read permission)
 */
authRoutes.get(
  "/activity-logs/:id",
  authenticate,
  requirePermission(PERMISSION_CODE.SECURITY_READ),
  controller.getActivityLogDetail as express.RequestHandler,
)

export default authRoutes
