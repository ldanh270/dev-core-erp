import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"

import type { FormEvent, ReactNode } from "react"
import { useState } from "react"

import { AlertTriangle, HelpCircle } from "lucide-react"

import {
  ConfirmContext,
  type IConfirmOptions,
  type IPromptOptions,
  PromptContext,
} from "./confirm-context"

/**
 * Global provider for app-styled confirmation (`useConfirm`) and text-input prompt (`usePrompt`) dialogs,
 * eliminating native `window.confirm()` and `window.prompt()` across the application.
 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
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

  const confirm = (opts: IConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setOptions(opts)
      setResolveRef({ resolve })
      setIsOpen(true)
    })
  }

  const prompt = (opts: IPromptOptions): Promise<string | null> => {
    return new Promise((resolve) => {
      setPromptOptions(opts)
      setPromptValue(opts.defaultValue ?? "")
      setPromptResolveRef({ resolve })
      setIsPromptOpen(true)
    })
  }

  const handleCancel = () => {
    setIsOpen(false)
    resolveRef?.resolve(false)
  }

  const handleConfirm = () => {
    setIsOpen(false)
    resolveRef?.resolve(true)
  }

  const handlePromptCancel = () => {
    setIsPromptOpen(false)
    promptResolveRef?.resolve(null)
  }

  const handlePromptSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = promptValue.trim()
    if (promptOptions.required && !trimmed) return
    setIsPromptOpen(false)
    promptResolveRef?.resolve(trimmed)
  }

  const isDestructive = options.variant === "destructive"
  const isPromptSubmitDisabled = Boolean(promptOptions.required && !promptValue.trim())

  return (
    <ConfirmContext.Provider value={confirm}>
      <PromptContext.Provider value={prompt}>
        {children}

        <AlertDialog
          open={isOpen}
          onOpenChange={(open) => {
            if (!open) handleCancel()
          }}
        >
          <AlertDialogContent
            size="default"
            className="sm:max-w-md rounded-modal border border-border/40 p-modal-body gap-5 shadow-2xl bg-background"
          >
            <AlertDialogHeader className="sm:grid-cols-[auto_1fr] sm:gap-x-4 sm:place-items-start sm:text-left">
              <AlertDialogMedia
                className={
                  isDestructive
                    ? "bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 size-11 mb-0 sm:row-span-2 rounded-card shrink-0"
                    : "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 size-11 mb-0 sm:row-span-2 rounded-card shrink-0"
                }
              >
                {options.icon ||
                  (isDestructive ? (
                    <AlertTriangle size={20} strokeWidth={2} />
                  ) : (
                    <HelpCircle size={20} strokeWidth={2} />
                  ))}
              </AlertDialogMedia>
              <AlertDialogTitle className="text-base font-semibold tracking-tight text-foreground sm:col-start-2">
                {options.title
                  ? translateUiLabel(options.title, locale)
                  : t("confirm.defaultTitle")}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-xs text-muted-foreground leading-relaxed sm:col-start-2">
                {options.description
                  ? translateUiLabel(options.description, locale)
                  : t("confirm.defaultDescription")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="sm:justify-end gap-2 border-t border-border/30 pt-3">
              <AlertDialogCancel
                variant="outline"
                size="sm"
                onClick={handleCancel}
                className="h-8 px-4 text-xs font-medium rounded-full"
              >
                {options.cancelText
                  ? translateUiLabel(options.cancelText, locale)
                  : t("actions.cancel")}
              </AlertDialogCancel>
              <AlertDialogAction
                variant={options.variant || "default"}
                size="sm"
                onClick={handleConfirm}
                className="h-8 px-4 text-xs font-medium rounded-full"
              >
                {options.confirmText
                  ? translateUiLabel(options.confirmText, locale)
                  : t("actions.confirm")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog
          open={isPromptOpen}
          onOpenChange={(open) => {
            if (!open) handlePromptCancel()
          }}
        >
          <DialogContent className="sm:max-w-md rounded-modal border border-border/40 p-modal-body gap-4 shadow-2xl bg-background">
            <form onSubmit={handlePromptSubmit} className="space-y-4">
              <DialogHeader>
                <DialogTitle className="text-base font-semibold tracking-tight text-foreground">
                  {promptOptions.title
                    ? translateUiLabel(promptOptions.title, locale)
                    : t("prompt.defaultTitle")}
                </DialogTitle>
                {promptOptions.description && (
                  <DialogDescription className="text-xs text-muted-foreground">
                    {translateUiLabel(promptOptions.description, locale)}
                  </DialogDescription>
                )}
              </DialogHeader>

              {promptOptions.multiline ? (
                <Textarea
                  autoFocus
                  value={promptValue}
                  onChange={(event) => setPromptValue(event.target.value)}
                  placeholder={
                    promptOptions.placeholder
                      ? translateUiLabel(promptOptions.placeholder, locale)
                      : undefined
                  }
                  className="min-h-24 resize-none rounded-field text-sm"
                />
              ) : (
                <Input
                  autoFocus
                  value={promptValue}
                  onChange={(event) => setPromptValue(event.target.value)}
                  placeholder={
                    promptOptions.placeholder
                      ? translateUiLabel(promptOptions.placeholder, locale)
                      : undefined
                  }
                  className="h-10 rounded-full text-sm"
                />
              )}

              <DialogFooter className="gap-2 border-t border-border/30 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePromptCancel}
                  className="h-8 px-4 text-xs font-medium rounded-full"
                >
                  {promptOptions.cancelText
                    ? translateUiLabel(promptOptions.cancelText, locale)
                    : t("actions.cancel")}
                </Button>
                <Button
                  type="submit"
                  variant={promptOptions.variant || "default"}
                  size="sm"
                  disabled={isPromptSubmitDisabled}
                  className="h-8 px-4 text-xs font-medium rounded-full"
                >
                  {promptOptions.confirmText
                    ? translateUiLabel(promptOptions.confirmText, locale)
                    : t("actions.confirm")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </PromptContext.Provider>
    </ConfirmContext.Provider>
  )
}
