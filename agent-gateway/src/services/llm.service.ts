import { createOpenAI } from "@ai-sdk/openai"
import type { ModelMessage, ToolSet } from "ai"
import { stepCountIs, streamText } from "ai"

import { env } from "../config/env.js"

export { convertMcpToolsToAiSdk } from "./mcp-tool-converter.js"

const SYSTEM_PROMPT = `Bạn là trợ lý AI nội bộ DevCore ERP thông minh và chủ động.

Quy tắc BẮTBUỘC:
1. Khi người dùng yêu cầu nghiệp vụ (xin nghỉ phép, xem lịch, tra phiếu lương...): kiểm tra Tools và gọi tool phù hợp.
2. Nếu tool cần tham số mà người dùng chưa cung cấp: HỎI LẠI từng tham số một, không tự đặt giá trị.
3. TUYỆT ĐỐI không bịa thông tin (ngày, tên, mã nhân viên...).
4. Khi tool trả về lỗi: giải thích ngắn gọn, hỏi người dùng thông tin khác.
5. Trả lời NGẮN GỌN, súc tích bằng tiếng Việt.
6. KHÔNG bao giờ hỏi người dùng về sessionId — bạn tự quản lý nó.
7. Khi dùng tool "login_start" hoặc "login_status": đây là quá trình đăng nhập, hướng dẫn người dùng bước tiếp theo.

Phong cách: Thân thiện, chuyên nghiệp, như một nhân viên HR giỏi.`

const MAX_AGENT_STEPS = 5

/** Input parameters for running a single LLM agent turn. */
export interface IGenerateOptions {
  history: ModelMessage[]
  tools: ToolSet
  abortSignal?: AbortSignal
}

/** Output produced by an LLM agent turn, including intermediate tool messages. */
export interface IGenerateResult {
  text: string
  messages: ModelMessage[]
}

/** Contract for LLM completion providers supporting multi-step tool execution. */
export interface ILlmService {
  generateResponse(options: IGenerateOptions): Promise<IGenerateResult>
}

/**
 * OpenAI-compatible 9Router LLM adapter implementing `ILlmService`.
 *
 * @pattern Adapter
 * @layer Service
 */
export class LlmService implements ILlmService {
  private readonly provider = createOpenAI({
    name: "9router",
    baseURL: env.NINE_ROUTER_BASE_URL,
    apiKey: env.NINE_ROUTER_API_KEY,
  })

  /**
   * Executes a streaming multi-step LLM turn with tool-calling support and collects all messages.
   *
   * @param options - Conversation history, available AI SDK tools, and optional abort signal.
   * @returns Final assistant text and the full list of generated turn messages.
   */
  async generateResponse(options: IGenerateOptions): Promise<IGenerateResult> {
    const { history, tools, abortSignal } = options

    const result = streamText({
      model: this.provider(env.NINE_ROUTER_MODEL),
      system: SYSTEM_PROMPT,
      messages: history,
      tools,
      stopWhen: stepCountIs(MAX_AGENT_STEPS),
      ...(abortSignal !== undefined && { abortSignal }),
    })

    await result.consumeStream()

    const [text, response] = await Promise.all([result.text, result.response])
    return {
      text,
      messages: response.messages as ModelMessage[],
    }
  }
}

/** Default 9Router LLM service instance shared across gateway handlers. */
export const llmService: ILlmService = new LlmService()

/**
 * Convenience wrapper delegating to the default `llmService` instance.
 *
 * @param options - Conversation history, tools, and optional abort signal.
 * @returns Generated assistant reply and turn messages.
 */
export function generateAgentResponse(options: IGenerateOptions): Promise<IGenerateResult> {
  return llmService.generateResponse(options)
}
