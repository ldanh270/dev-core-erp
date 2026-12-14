import { Telegraf } from "telegraf"

import { env } from "../config/env.js"
import { createAuthMiddleware } from "../middlewares/auth.middleware.js"
import { createRateLimitMiddleware } from "../middlewares/rate-limit.middleware.js"
import { llmService, type ILlmService } from "../services/llm.service.js"
import { mcpService, type IMcpService } from "../services/mcp.service.js"
import { redisService, type IRedisService } from "../services/redis.service.js"
import { logger, type ILogger } from "../utils/logger.js"
import { createAgentMessageHandler } from "./handler.js"

const UNSUPPORTED_MEDIA_TYPES = ["photo", "document", "video", "audio", "voice", "sticker"] as const

/** Dependencies injected into the Telegram bot factory. */
export interface IBotDeps {
  redisService?: IRedisService
  mcpService?: IMcpService
  llmService?: ILlmService
  logger?: ILogger
}

/**
 * Composes and configures the Telegraf bot with injected middleware, commands, and handlers.
 *
 * @param deps - Optional service overrides for dependency injection and testing.
 * @returns Configured `Telegraf` bot instance ready to launch.
 */
export function createBot(deps: IBotDeps = {}): Telegraf {
  const redis = deps.redisService ?? redisService
  const mcp = deps.mcpService ?? mcpService
  const llm = deps.llmService ?? llmService
  const log = deps.logger ?? logger

  const bot = new Telegraf(env.TELEGRAM_BOT_TOKEN)
  const rateLimit = createRateLimitMiddleware(redis)
  const auth = createAuthMiddleware({ redisService: redis, mcpService: mcp, logger: log })
  const onAgentMessage = createAgentMessageHandler({
    redisService: redis,
    mcpService: mcp,
    llmService: llm,
    logger: log,
  })

  bot.use(rateLimit)

  bot.command("start", async (ctx) => {
    const name = ctx.from.first_name ?? "bạn"
    await ctx.reply(
      `👋 Xin chào ${name}! Tôi là trợ lý AI DevCore ERP.\n\n` +
        `Tôi có thể giúp bạn:\n` +
        `• 📅 Xem lịch làm việc\n` +
        `• 🏖 Nộp đơn xin nghỉ phép\n` +
        `• 💰 Tra cứu phiếu lương\n` +
        `• 📋 Quản lý dự án và nhiệm vụ\n\n` +
        `Hãy nhắn tin để bắt đầu — tôi sẽ hướng dẫn bạn đăng nhập nếu cần.`,
    )
  })

  bot.command("logout", auth, async (ctx) => {
    const userId = String(ctx.from.id)
    await redis.deleteSession(userId)
    await redis.clearHistory(userId)
    await ctx.reply(
      "👋 Đã đăng xuất thành công. Lịch sử trò chuyện đã được xóa.\n" +
        "Nhắn tin bất kỳ để đăng nhập lại.",
    )
  })

  bot.command("clear", auth, async (ctx) => {
    const userId = String(ctx.from.id)
    await redis.clearHistory(userId)
    await ctx.reply("🗑 Lịch sử trò chuyện đã được xóa. Bắt đầu cuộc hội thoại mới!")
  })

  bot.command("help", async (ctx) => {
    await ctx.reply(
      `📖 Hướng dẫn sử dụng:\n\n` +
        `/start — Giới thiệu và bắt đầu\n` +
        `/logout — Đăng xuất khỏi hệ thống\n` +
        `/clear — Xóa lịch sử trò chuyện\n` +
        `/help — Hiển thị hướng dẫn này\n\n` +
        `Để sử dụng nghiệp vụ, chỉ cần nhắn tin tự nhiên, ví dụ:\n` +
        `"Tôi muốn xin nghỉ phép ngày mai"`,
    )
  })

  bot.on("text", auth, onAgentMessage)

  for (const type of UNSUPPORTED_MEDIA_TYPES) {
    bot.on(type as "photo", async (ctx) => {
      await ctx.reply("📝 Hiện tại tôi chỉ hỗ trợ xử lý tin nhắn văn bản.")
    })
  }

  bot.catch((err, ctx) => {
    log.error("Bot", `Unhandled error for update ${ctx.updateType}`, err)
  })

  return bot
}
