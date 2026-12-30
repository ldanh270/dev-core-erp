import { z } from "zod"

/** Validation schema for DevCore ERP username/password login credentials. */
export const LoginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
})

/** Validation schema for revoking an active MCP session ID. */
export const LogoutSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
})

/** Inferred credentials input for `AuthService.login`. */
export type LoginInput = z.infer<typeof LoginSchema>

/** Inferred input for terminating an MCP session. */
export type LogoutInput = z.infer<typeof LogoutSchema>
