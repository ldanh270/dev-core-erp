import type { ReactNode } from "react"
import { createContext, useContext } from "react"

/** Configuration payload for the asynchronous confirmation dialog. */
export interface IConfirmOptions {
  title?: string
  description?: string
  confirmText?: string
  cancelText?: string
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"
  icon?: ReactNode
}

/** Configuration payload for the asynchronous text-input prompt dialog. */
export interface IPromptOptions {
  title?: string
  description?: string
  placeholder?: string
  defaultValue?: string
  confirmText?: string
  cancelText?: string
  multiline?: boolean
  required?: boolean
  variant?: "default" | "destructive"
}

export type ConfirmContextType = (options: IConfirmOptions) => Promise<boolean>
export type PromptContextType = (options: IPromptOptions) => Promise<string | null>

/** React context providing the imperative confirmation dialog trigger. */
export const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined)

/** React context providing the imperative text-prompt dialog trigger. */
export const PromptContext = createContext<PromptContextType | undefined>(undefined)

/**
 * Returns the global confirmation dialog trigger backed by `ConfirmProvider`.
 */
export function useConfirm() {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error("useConfirm must be used within a ConfirmProvider")
  }
  return context
}

/**
 * Returns the global text-input prompt dialog trigger backed by `ConfirmProvider`.
 * Replaces native `window.prompt()` with the app's styled `Dialog` + `Input`/`Textarea`.
 */
export function usePrompt() {
  const context = useContext(PromptContext)
  if (!context) {
    throw new Error("usePrompt must be used within a ConfirmProvider")
  }
  return context
}
