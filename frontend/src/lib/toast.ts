import { getCurrentLocale } from "@/i18n"
import { translateToastMessage } from "@/i18n/translate-toast"

import type { ReactNode } from "react"

import { type ExternalToast, toast as sonnerToast } from "sonner"

type ToastMessageInput = ReactNode | (() => ReactNode)
type ToastId = string | number

/** Public contract for the localized application toast adapter. */
export interface IAppToast {
  (message: ToastMessageInput, options?: ExternalToast): ToastId
  success: (message: ToastMessageInput, options?: ExternalToast) => ToastId
  error: (message: ToastMessageInput, options?: ExternalToast) => ToastId
  warning: (message: ToastMessageInput, options?: ExternalToast) => ToastId
  info: (message: ToastMessageInput, options?: ExternalToast) => ToastId
  loading: (message: ToastMessageInput, options?: ExternalToast) => ToastId
  message: (message: ToastMessageInput, options?: ExternalToast) => ToastId
  dismiss: (id?: ToastId) => ToastId
  custom: typeof sonnerToast.custom
}

const localizeNode = (value: ToastMessageInput): ToastMessageInput => {
  if (typeof value === "string") {
    return translateToastMessage(value, getCurrentLocale())
  }
  return value
}

const localizeOptions = (options?: ExternalToast): ExternalToast | undefined => {
  if (!options) return options
  if (typeof options.description !== "string") return options

  return {
    ...options,
    description: translateToastMessage(options.description, getCurrentLocale()),
  }
}

/**
 * Application toast adapter wrapping `sonner` so every notification automatically
 * localizes messages and descriptions according to the active UI locale.
 *
 * @pattern Adapter
 */
const appToast: IAppToast = Object.assign(
  (message: ToastMessageInput, options?: ExternalToast) =>
    sonnerToast(localizeNode(message), localizeOptions(options)),
  {
    success: (message: ToastMessageInput, options?: ExternalToast) =>
      sonnerToast.success(localizeNode(message), localizeOptions(options)),
    error: (message: ToastMessageInput, options?: ExternalToast) =>
      sonnerToast.error(localizeNode(message), localizeOptions(options)),
    warning: (message: ToastMessageInput, options?: ExternalToast) =>
      sonnerToast.warning(localizeNode(message), localizeOptions(options)),
    info: (message: ToastMessageInput, options?: ExternalToast) =>
      sonnerToast.info(localizeNode(message), localizeOptions(options)),
    loading: (message: ToastMessageInput, options?: ExternalToast) =>
      sonnerToast.loading(localizeNode(message), localizeOptions(options)),
    message: (message: ToastMessageInput, options?: ExternalToast) =>
      sonnerToast.message(localizeNode(message), localizeOptions(options)),
    dismiss: (id?: ToastId) => sonnerToast.dismiss(id),
    custom: sonnerToast.custom,
  },
)

export { appToast as toast }
export type { ExternalToast }
