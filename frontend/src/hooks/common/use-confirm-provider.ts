import type { IConfirmOptions, IPromptOptions } from "@/components/common/confirm-context"
import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"

import type { FormEvent } from "react"
import { useCallback, useState } from "react"

/**
 * Manages imperative confirmation and text-input prompt dialog state, promise resolvers,
 * localized copy resolution, and submission/cancellation handlers for `ConfirmProvider`.
 *
 * @returns Context callbacks (`confirm`, `prompt`), dialog state, resolved labels, and event handlers.
 */
export function useConfirmProvider() {
  const { t, locale } = useLocale()
  const [isOpen, setIsOpen] = useState(false)
  const [options, setOptions] = useState<IConfirmOptions>({})
  const [resolveRef, setResolveRef] = useState<{ resolve: (value: boolean) => void } | null>(null)

  const [isPromptOpen, setIsPromptOpen] = useState(false)
  const [promptOptions, setPromptOptions] = useState<IPromptOptions>({})
  const [promptValue, setPromptValue] = useState("")
  const [promptResolveRef, setPromptResolveRef] = useState<{
    resolve: (value: string | null) => void
  } | null>(null)

  const confirm = useCallback((opts: IConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setOptions(opts)
      setResolveRef({ resolve })
      setIsOpen(true)
    })
  }, [])

  const prompt = useCallback((opts: IPromptOptions): Promise<string | null> => {
    return new Promise((resolve) => {
      setPromptOptions(opts)
      setPromptValue(opts.defaultValue ?? "")
      setPromptResolveRef({ resolve })
      setIsPromptOpen(true)
    })
  }, [])

  const handleCancel = useCallback(() => {
    setIsOpen(false)
    resolveRef?.resolve(false)
  }, [resolveRef])

  const handleConfirm = useCallback(() => {
    setIsOpen(false)
    resolveRef?.resolve(true)
  }, [resolveRef])

  const handleConfirmOpenChange = useCallback(
    (open: boolean) => {
      if (!open) handleCancel()
    },
    [handleCancel],
  )

  const handlePromptCancel = useCallback(() => {
    setIsPromptOpen(false)
    promptResolveRef?.resolve(null)
  }, [promptResolveRef])

  const handlePromptOpenChange = useCallback(
    (open: boolean) => {
      if (!open) handlePromptCancel()
    },
    [handlePromptCancel],
  )

  const handlePromptSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      const trimmed = promptValue.trim()
      if (promptOptions.required && !trimmed) return
      setIsPromptOpen(false)
      promptResolveRef?.resolve(trimmed)
    },
    [promptOptions.required, promptResolveRef, promptValue],
  )

  const isDestructive = options.variant === "destructive"
  const isPromptSubmitDisabled = Boolean(promptOptions.required && !promptValue.trim())

  const confirmLabels = {
    title: options.title ? translateUiLabel(options.title, locale) : t("confirm.defaultTitle"),
    description: options.description
      ? translateUiLabel(options.description, locale)
      : t("confirm.defaultDescription"),
    cancelText: options.cancelText
      ? translateUiLabel(options.cancelText, locale)
      : t("actions.cancel"),
    confirmText: options.confirmText
      ? translateUiLabel(options.confirmText, locale)
      : t("actions.confirm"),
  }

  const promptLabels = {
    title: promptOptions.title
      ? translateUiLabel(promptOptions.title, locale)
      : t("prompt.defaultTitle"),
    description: promptOptions.description
      ? translateUiLabel(promptOptions.description, locale)
      : undefined,
    placeholder: promptOptions.placeholder
      ? translateUiLabel(promptOptions.placeholder, locale)
      : undefined,
    cancelText: promptOptions.cancelText
      ? translateUiLabel(promptOptions.cancelText, locale)
      : t("actions.cancel"),
    confirmText: promptOptions.confirmText
      ? translateUiLabel(promptOptions.confirmText, locale)
      : t("actions.confirm"),
  }

  return {
    confirm,
    prompt,
    isOpen,
    options,
    isDestructive,
    confirmLabels,
    handleCancel,
    handleConfirm,
    handleConfirmOpenChange,
    isPromptOpen,
    promptOptions,
    promptValue,
    setPromptValue,
    isPromptSubmitDisabled,
    promptLabels,
    handlePromptCancel,
    handlePromptOpenChange,
    handlePromptSubmit,
  }
}
