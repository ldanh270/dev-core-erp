import type { CoreTool } from "ai"
import { tool } from "ai"
import { z } from "zod"

import type { IMcpToolDefinition } from "./mcp.service.js"

const SESSION_ID_PARAM = "sessionId"

/**
 * Converts a JSON Schema property node into an equivalent Zod schema for AI SDK tool binding.
 *
 * @param schema - Raw JSON Schema definition for a single property.
 * @param fallbackDescription - Description applied when the schema omits one.
 * @returns Zod schema matching the JSON Schema constraints.
 */
function zodFromJsonSchema(
  schema: Record<string, unknown>,
  fallbackDescription: string,
): z.ZodTypeAny {
  if (Array.isArray(schema.enum) && schema.enum.length > 0) {
    const values = schema.enum.filter((value): value is string => typeof value === "string")
    if (values.length === schema.enum.length) {
      return z.enum(values as [string, ...string[]]).describe(fallbackDescription)
    }
  }

  if (Array.isArray(schema.oneOf) || Array.isArray(schema.anyOf)) {
    const variants = (schema.oneOf ?? schema.anyOf) as Array<Record<string, unknown>>
    const parsed = variants.map((variant) => zodFromJsonSchema(variant, fallbackDescription))
    if (parsed.length > 1) {
      return z.union(parsed as [z.ZodTypeAny, z.ZodTypeAny, ...z.ZodTypeAny[]])
    }
    if (parsed.length === 1) return parsed[0]
  }

  let result: z.ZodTypeAny
  switch (schema.type) {
    case "number":
    case "integer": {
      let numberSchema = z.number()
      if (typeof schema.minimum === "number") numberSchema = numberSchema.min(schema.minimum)
      if (typeof schema.maximum === "number") numberSchema = numberSchema.max(schema.maximum)
      result = numberSchema
      break
    }
    case "boolean":
      result = z.boolean()
      break
    case "array": {
      const itemSchema = (schema.items as Record<string, unknown> | undefined) ?? {}
      let arraySchema = z.array(zodFromJsonSchema(itemSchema, fallbackDescription))
      if (typeof schema.minItems === "number") arraySchema = arraySchema.min(schema.minItems)
      if (typeof schema.maxItems === "number") arraySchema = arraySchema.max(schema.maxItems)
      result = arraySchema
      break
    }
    case "object": {
      const childProperties = (schema.properties as Record<string, unknown> | undefined) ?? {}
      const childRequired = new Set(
        Array.isArray(schema.required)
          ? schema.required.filter((value): value is string => typeof value === "string")
          : [],
      )
      const shapeEntries = Object.entries(childProperties).map(([childKey, childSchema]) => {
        const child = zodFromJsonSchema(childSchema as Record<string, unknown>, childKey)
        return [childKey, childRequired.has(childKey) ? child : child.optional()] as const
      })
      result = z.object(Object.fromEntries(shapeEntries))
      break
    }
    default:
      result = z.string()
  }

  if (typeof schema.minLength === "number" && result instanceof z.ZodString) {
    result = result.min(schema.minLength)
  }
  if (typeof schema.maxLength === "number" && result instanceof z.ZodString) {
    result = result.max(schema.maxLength)
  }
  return result.describe(fallbackDescription)
}

/**
 * Converts MCP tool definitions into Vercel AI SDK `CoreTool` maps, stripping `sessionId`
 * because the gateway injects session context automatically on execution.
 *
 * @param mcpTools - Raw tool metadata returned by the MCP server.
 * @param onToolCall - Callback invoked when the model executes a tool.
 * @returns Tool registry keyed by tool name ready for `streamText`.
 */
export function convertMcpToolsToAiSdk(
  mcpTools: IMcpToolDefinition[],
  onToolCall: (name: string, args: Record<string, unknown>) => Promise<unknown>,
): Record<string, CoreTool> {
  const toolEntries = mcpTools.map((mcpTool) => {
    const properties = mcpTool.inputSchema.properties ?? {}
    const required = mcpTool.inputSchema.required ?? []
    const schemaEntries = Object.entries(properties)
      .filter(([key]) => key !== SESSION_ID_PARAM)
      .map(([key, propDef]) => {
        const prop = propDef as Record<string, unknown>
        const description = (prop.description as string | undefined) ?? key
        const zodType = zodFromJsonSchema(prop, description)
        return [key, required.includes(key) ? zodType : zodType.optional()] as const
      })

    const aiTool = tool({
      description: mcpTool.description ?? mcpTool.name,
      parameters: z.object(Object.fromEntries(schemaEntries)),
      execute: async (args) => onToolCall(mcpTool.name, args as Record<string, unknown>),
    })
    return [mcpTool.name, aiTool] as const
  })

  return Object.fromEntries(toolEntries)
}
