import type { Context, MiddlewareFn } from "telegraf"

import { type IMcpService, mcpService } from "../services/mcp.service.js"
import { type IRedisService, redisService } from "../services/redis.service.js"
import { type ILogger, logger } from "../utils/logger.js"

const LOGIN_POLL_INTERVAL_MS = 5_000
const LOGIN_POLL_MAX_MS = 5 * 60_000

/** Dependencies required by the Telegram authentication middleware. */
export interface IAuthMiddlewareDeps {
  redisService: IRedisService
  mcpService: IMcpService
  logger?: ILogger
}

/**
 * Polls MCP login status until completion, failure, or timeout, updating Redis and notifying the user.
 *
 * @param deps - Injected Redis and MCP service dependencies.
 * @param loginId - Pending browser login flow identifier.
 * @param userId - Telegram user identifier.
 * @param notifyUser - Callback to deliver status messages back to Telegram.
 */
async function pollLoginCompletion(
  deps: Pick<IAuthMiddlewareDeps, "redisService" | "mcpService">,
  loginId: string,
  userId: string,
  notifyUser: (text: string) => Promise<void>,
): Promise<void> {
  const deadline = Date.now() + LOGIN_POLL_MAX_MS

  return new Promise((resolve) => {
    const timer = setInterval(async () => {
      if (Date.now() > deadline) {
        clearInterval(timer)
        await deps.redisService.deletePendingLogin(userId)
        await notifyUser("⏰ Hết thời gian đăng nhập. Nhắn bất kỳ tin nhắn nào để thử lại.")
        resolve()
        return
      }

      const result = await deps.mcpService.pollLoginStatus(loginId)

      if (!result.success) {
        clearInterval(timer)
        await deps.redisService.deletePendingLogin(userId)
        await notifyUser("❌ Lỗi kiểm tra trạng thái đăng nhập. Vui lòng thử lại.")
        resolve()
        return
      }

      const { status, sessionId } = result.data
      if (status === "pending") return

      clearInterval(timer)
      await deps.redisService.deletePendingLogin(userId)

      if (status === "completed" && sessionId) {
        await deps.redisService.setSession(userId, sessionId)
        await notifyUser("✅ Đăng nhập thành công! Bạn có thể bắt đầu sử dụng trợ lý ngay bây giờ.")
      } else {
        await notifyUser("❌ Đăng nhập thất bại. Vui lòng nhắn tin để thử lại.")
      }

      resolve()
    }, LOGIN_POLL_INTERVAL_MS)
  })
}

/**
 * Factory creating the Telegraf authentication middleware with injected services.
 *
 * @param deps - Redis, MCP, and optional logger dependencies.
 * @returns Telegraf middleware that attaches `ctx.state.sessionId` or starts browser login.
 */
export function createAuthMiddleware(deps: IAuthMiddlewareDeps): MiddlewareFn<Context> {
  const log = deps.logger ?? logger

  return async (ctx, next) => {
    const telegramUserId = ctx.from?.id
    if (!telegramUserId) {
      await ctx.reply("Không thể xác định người dùng.")
      return
    }
    const userId = String(telegramUserId)

    const session = await deps.redisService.getSession(userId)
    if (session) {
      ctx.state.sessionId = session.sessionId
      return next()
    }

    const pendingLoginId = await deps.redisService.getPendingLogin(userId)
    if (pendingLoginId) {
      await ctx.reply("🔄 Bạn đang trong quá trình đăng nhập. Vui lòng hoàn tất trên trình duyệt.")
      return
    }

    await ctx.reply("🔐 Bạn chưa đăng nhập. Đang khởi tạo liên kết đăng nhập...")

    const loginResult = await deps.mcpService.startLogin()
    if (!loginResult.success) {
      await ctx.reply(
        `❌ Không thể tạo liên kết đăng nhập: ${loginResult.error}\nVui lòng thử lại sau.`,
      )
      return
    }

    const { loginId, loginUrl } = loginResult.data
    await deps.redisService.setPendingLogin(userId, loginId)
    await ctx.reply(
      `🌐 Vui lòng mở liên kết sau để đăng nhập vào hệ thống DevCore ERP:\n\n${loginUrl}\n\n⏳ Liên kết hết hạn sau 5 phút.`,
      { parse_mode: "HTML" },
    )

    pollLoginCompletion(deps, loginId, userId, async (text) => {
      await ctx.telegram.sendMessage(telegramUserId, text)
    }).catch((err: unknown) => {
      log.error("Auth", "Login status poll error", err, { userId })
    })
  }
}

/** Default Telegraf authentication middleware bound to the shared gateway services. */
export const authMiddleware: MiddlewareFn<Context> = createAuthMiddleware({
  redisService,
  mcpService,
  logger,
})
