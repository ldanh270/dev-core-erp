import type { ReactNode } from "react"
import { createContext, useContext } from "react"

export interface ConfirmOptions {
  title?: string
  description?: string
  confirmText?: string
  cancelText?: string
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"
  icon?: ReactNode
}

export type ConfirmContextType = (options: ConfirmOptions) => Promise<boolean>

export const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined)

export function useConfirm() {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error("useConfirm must be used within a ConfirmProvider")
  }
  return context
}
