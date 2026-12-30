import type { ModelMessage } from "ai"
import type { Context } from "telegraf"

import { env } from "../config/env.js"
import { convertMcpToolsToAiSdk, llmService, type ILlmService } from "../services/llm.service.js"
import { mcpService, type IMcpService } from "../services/mcp.service.js"
import { redisService, type IRedisService } from "../services/redis.service.js"
import { logger, type ILogger } from "../utils/logger.js"

/** Dependencies required to process an incoming Telegram agent message. */
export interface IAgentHandlerDeps {
  redisService: IRedisService
  mcpService: IMcpService
  llmService: ILlmService
  logger?: ILogger
}

/**
 * Factory creating the Telegram text message handler that orchestrates history,
 * MCP tool execution, and LLM response generation via injected dependencies.
 *
 * @param deps - Injected Redis, MCP, LLM, and logger services.
 * @returns Async Telegraf handler for authenticated text messages.
 */
export function createAgentMessageHandler(deps: IAgentHandlerDeps) {
  const log = deps.logger ?? logger

  return async function handleAgentMessage(ctx: Context): Promise<void> {
    const userId = String(ctx.from?.id)
    const sessionId: string = ctx.state.sessionId
    const userText = (ctx as Context & { message: { text: string } }).message?.text

    if (!userText) return

    await ctx.sendChatAction("typing")

    const history = await deps.redisService.getHistory(userId)
    const userMessage: ModelMessage = { role: "user", content: userText }
    const currentMessages: ModelMessage[] = [...history, userMessage]

    const mcpTools = await deps.mcpService.getTools()
    const aiTools = convertMcpToolsToAiSdk(mcpTools, async (toolName, toolArgs) => {
      const result = await deps.mcpService.callTool(toolName, toolArgs, sessionId)

      if (!result.success) {
        if (result.code === "UNAUTHORIZED") {
          await deps.redisService.deleteSession(userId)
          await deps.redisService.clearHistory(userId)
          return {
            error: true,
            message:
              "Phiên đăng nhập đã hết hạn. Hãy thông báo cho người dùng rằng họ cần đăng nhập lại (chỉ cần nhắn tin bất kỳ).",
          }
        }

        return {
          error: true,
          message: `Hệ thống báo lỗi: ${result.error}. Hãy giải thích ngắn gọn và hỏi người dùng thông tin khác nếu cần.`,
        }
      }

      return result.data
    })

    const controller = new AbortController()
    const timeoutHandle = setTimeout(() => controller.abort(), env.AGENT_TIMEOUT_MS)

    try {
      const { text, messages: newMessages } = await deps.llmService.generateResponse({
        history: currentMessages,
        tools: aiTools,
        abortSignal: controller.signal,
      })

      const replyText = text.trim() || "Tôi đã xử lý yêu cầu của bạn."
      await ctx.reply(replyText)
      await deps.redisService.appendHistory(userId, [userMessage, ...newMessages])
    } catch (err: unknown) {
      const isAborted =
        err instanceof Error &&
        (err.name === "AbortError" || err.message.includes("aborted"))

      if (isAborted) {
        await ctx.reply("⏱ Yêu cầu xử lý quá lâu. Vui lòng thử lại hoặc gửi yêu cầu ngắn hơn.")
      } else {
        log.error("Handler", "Unexpected agent error", err, { userId })
        await ctx.reply("❌ Đã xảy ra lỗi không mong muốn. Xin thử lại.")
      }
    } finally {
      clearTimeout(timeoutHandle)
    }
  }
}

/** Default Telegram agent message handler wired to the shared gateway services. */
export const handleAgentMessage = createAgentMessageHandler({
  redisService,
  mcpService,
  llmService,
  logger,
})
