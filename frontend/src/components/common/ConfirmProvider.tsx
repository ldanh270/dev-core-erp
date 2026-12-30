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
import { useConfirmProvider } from "@/hooks/common/use-confirm-provider"

import type { ReactNode } from "react"

import { AlertTriangle, HelpCircle } from "lucide-react"

import { ConfirmContext, PromptContext } from "./confirm-context"

/** Props contract for `ConfirmProvider`. */
export interface IConfirmProviderProps {
  /** Subtree granted access to `useConfirm` and `usePrompt` contexts. */
  children: ReactNode
}

/**
 * Global provider for app-styled confirmation (`useConfirm`) and text-input prompt (`usePrompt`) dialogs,
 * replacing native `window.confirm()` and `window.prompt()` across the application.
 * UI & context wiring only; dialog state, promise resolvers, and label localization live in `useConfirmProvider`.
 *
 * @param props - Descendant tree wrapped by the confirmation and prompt contexts.
 */
export function ConfirmProvider({ children }: IConfirmProviderProps) {
  const {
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
  } = useConfirmProvider()

  return (
    <ConfirmContext.Provider value={confirm}>
      <PromptContext.Provider value={prompt}>
        {children}

        <AlertDialog open={isOpen} onOpenChange={handleConfirmOpenChange}>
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
                {confirmLabels.title}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-xs/relaxed text-muted-foreground sm:col-start-2">
                {confirmLabels.description}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="sm:justify-end gap-2 border-t border-border/30 pt-3">
              <AlertDialogCancel
                variant="outline"
                size="sm"
                onClick={handleCancel}
                className="h-8 px-4 text-xs font-medium rounded-full"
              >
                {confirmLabels.cancelText}
              </AlertDialogCancel>
              <AlertDialogAction
                variant={options.variant || "default"}
                size="sm"
                onClick={handleConfirm}
                className="h-8 px-4 text-xs font-medium rounded-full"
              >
                {confirmLabels.confirmText}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={isPromptOpen} onOpenChange={handlePromptOpenChange}>
          <DialogContent className="sm:max-w-md rounded-modal border border-border/40 p-modal-body gap-4 shadow-2xl bg-background">
            <form onSubmit={handlePromptSubmit} className="space-y-4">
              <DialogHeader>
                <DialogTitle className="text-base font-semibold tracking-tight text-foreground">
                  {promptLabels.title}
                </DialogTitle>
                {promptLabels.description && (
                  <DialogDescription className="text-xs text-muted-foreground">
                    {promptLabels.description}
                  </DialogDescription>
                )}
              </DialogHeader>

              {promptOptions.multiline ? (
                <Textarea
                  autoFocus
                  value={promptValue}
                  onChange={(event) => {
                    setPromptValue(event.target.value)
                  }}
                  placeholder={promptLabels.placeholder}
                  className="min-h-24 resize-none rounded-field text-sm"
                />
              ) : (
                <Input
                  autoFocus
                  value={promptValue}
                  onChange={(event) => {
                    setPromptValue(event.target.value)
                  }}
                  placeholder={promptLabels.placeholder}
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
                  {promptLabels.cancelText}
                </Button>
                <Button
                  type="submit"
                  variant={promptOptions.variant || "default"}
                  size="sm"
                  disabled={isPromptSubmitDisabled}
                  className="h-8 px-4 text-xs font-medium rounded-full"
                >
                  {promptLabels.confirmText}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </PromptContext.Provider>
    </ConfirmContext.Provider>
  )
}
