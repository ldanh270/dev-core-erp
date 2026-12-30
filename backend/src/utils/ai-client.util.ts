import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { AppError } from "@/utils/error.util.ts"
import { logger } from "@/utils/logger.util.ts"

export interface IAiMessage {
  role: "system" | "user" | "assistant"
  content: string
}

async function callGeminiFallback(prompt: string, isJson: boolean): Promise<string> {
  const geminiKey = process.env.GEMINI_API_KEY
  if (!geminiKey || geminiKey === "your_gemini_api_key") {
    throw new AppError(
      "No Gemini API Key available for fallback.",
      HttpStatusCode.SERVICE_UNAVAILABLE,
      ErrorLayer.SERVICE,
    )
  }

  logger.info("Fallback triggered: Calling Google Gemini API...")
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`

  interface IGeminiRequestBody {
    contents: Array<{
      parts: Array<{ text: string }>
    }>
    generationConfig?: {
      responseMimeType: string
    }
  }

  const body: IGeminiRequestBody = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
  }

  if (isJson) {
    body.generationConfig = {
      responseMimeType: "application/json",
    }
  }

  // 30 seconds timeout for fallback Gemini request
  const controller = new AbortController()
  const timeoutId = setTimeout(() => {
    controller.abort()
  }, 30000)

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new AppError(
        `Gemini API error! Status: ${response.status}`,
        HttpStatusCode.SERVICE_UNAVAILABLE,
        ErrorLayer.SERVICE,
      )
    }

    interface IGeminiResponse {
      candidates: Array<{
        content: {
          parts: Array<{ text: string }>
        }
      }>
    }

    const data = (await response.json()) as IGeminiResponse
    return data.candidates[0].content.parts[0].text.trim()
  } catch (err) {
    clearTimeout(timeoutId)
    throw err
  }
}

function getAiConfig() {
  const apiKey = process.env.AI_API_KEY || ""
  const baseURL = process.env.AI_BASE_URL || "https://openrouter.ai/api/v1"
  const model = process.env.AI_MODEL || "google/gemini-2.5-flash"
  return { apiKey, baseURL, model }
}

/**
 * AI client facade providing LLM text and structured JSON completions.
 * Routes through configured primary gateway (e.g. OpenRouter / local LM Studio) with automated Gemini API fallback.
 */
export const aiClient = {
  /**
   * Generates structured JSON output parsed into type T from the LLM.
   * Strips markdown codeblocks and unwraps nested array keys if needed.
   *
   * @template T - Expected returned data structure
   * @param prompt - Main user prompt explaining instructions and input data
   * @param systemPrompt - Optional system role instructions
   * @returns Parsed JSON object of type T
   * @throws {Error} If both primary gateway and Gemini fallback fail or output cannot be parsed
   */
  generateJson: async <T>(prompt: string, systemPrompt?: string): Promise<T> => {
    const { apiKey, baseURL, model } = getAiConfig()

    let finalPrompt = prompt
    if (!/json/i.test(prompt) && (!systemPrompt || !/json/i.test(systemPrompt))) {
      finalPrompt += "\nReturn valid JSON format."
    }

    const messages: IAiMessage[] = []
    if (systemPrompt) {
      messages.push({ role: "system", content: systemPrompt })
    }
    messages.push({ role: "user", content: finalPrompt })

    let responseText = ""

    // Set 35 seconds timeout for local AI server request
    const controller = new AbortController()
    const timeoutId = setTimeout(() => {
      controller.abort()
    }, 35000)

    try {
      logger.info(`Calling AI server at ${baseURL} using model ${model}...`)
      const response = await fetch(`${baseURL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": process.env.SERVER_URL || "http://localhost:5000",
          "X-Title": "DevCore ERP",
        },
        body: JSON.stringify({
          model,
          messages,
          response_format: { type: "json_object" },
          temperature: 0.1,
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const body = await response.text()
        throw new AppError(
          `HTTP error! Status: ${response.status}. Details: ${body}`,
          HttpStatusCode.SERVICE_UNAVAILABLE,
          ErrorLayer.SERVICE,
        )
      }

      interface IChatCompletionResponse {
        choices: Array<{
          message: {
            content: string
          }
        }>
      }

      const resData = (await response.json()) as IChatCompletionResponse
      responseText = resData.choices[0].message.content.trim()
    } catch (err) {
      clearTimeout(timeoutId)
      const error = err as Error
      logger.warn("AI JSON call failed, trying fallback to Google Gemini...", error.message)
      try {
        responseText = await callGeminiFallback(prompt, true)
      } catch (fallbackErr) {
        const fallbackError = fallbackErr as Error
        logger.error("All AI endpoints failed.", fallbackError.message)
        throw new AppError(
          "Không thể kết nối đến cả AI cục bộ và Gemini API.",
          HttpStatusCode.SERVICE_UNAVAILABLE,
          ErrorLayer.SERVICE,
        )
      }
    }

    // Clean markdown codeblocks if AI wraps JSON in ```json ... ```
    if (responseText.startsWith("```")) {
      responseText = responseText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/, "")
        .replace(/\s*```$/, "")
    }

    const parsed = JSON.parse(responseText.trim())

    // If an object is returned wrapping an array property (e.g. { tasks: [...] } or { suggestions: [...] }), unwrap it
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const keys = Object.keys(parsed)
      for (const key of keys) {
        if (Array.isArray((parsed as Record<string, unknown>)[key])) {
          return (parsed as Record<string, unknown>)[key] as T
        }
      }
    }

    return parsed as T
  },

  /**
   * Generates unstructured free-text output from the LLM.
   *
   * @param prompt - Main user prompt
   * @param systemPrompt - Optional system role instructions
   * @returns Raw text completion from model
   * @throws {Error} If both primary gateway and Gemini fallback fail
   */
  generateText: async (prompt: string, systemPrompt?: string): Promise<string> => {
    const { apiKey, baseURL, model } = getAiConfig()

    const messages: IAiMessage[] = []
    if (systemPrompt) {
      messages.push({ role: "system", content: systemPrompt })
    }
    messages.push({ role: "user", content: prompt })

    let responseText = ""

    // Set 35 seconds timeout for local AI server request
    const controller = new AbortController()
    const timeoutId = setTimeout(() => {
      controller.abort()
    }, 35000)

    try {
      logger.info(`Calling AI server at ${baseURL} using model ${model}...`)
      const response = await fetch(`${baseURL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": process.env.SERVER_URL || "http://localhost:5000",
          "X-Title": "DevCore ERP",
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.1,
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const body = await response.text()
        throw new AppError(
          `HTTP error! Status: ${response.status}. Details: ${body}`,
          HttpStatusCode.SERVICE_UNAVAILABLE,
          ErrorLayer.SERVICE,
        )
      }

      interface IChatCompletionResponse {
        choices: Array<{
          message: {
            content: string
          }
        }>
      }

      const resData = (await response.json()) as IChatCompletionResponse
      responseText = resData.choices[0].message.content.trim()
    } catch (err) {
      clearTimeout(timeoutId)
      const error = err as Error
      logger.warn("AI text call failed, trying fallback to Google Gemini...", error.message)
      try {
        responseText = await callGeminiFallback(prompt, false)
      } catch (fallbackErr) {
        const fallbackError = fallbackErr as Error
        logger.error("All AI endpoints failed.", fallbackError.message)
        throw new AppError(
          "Không thể kết nối đến cả AI cục bộ và Gemini API.",
          HttpStatusCode.SERVICE_UNAVAILABLE,
          ErrorLayer.SERVICE,
        )
      }
    }

    return responseText
  },
}
