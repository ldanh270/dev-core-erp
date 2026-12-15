import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

import { X } from "lucide-react"

export interface IAppModalProps {
  isOpen: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  children: ReactNode
  /**
   * Action buttons rendered on the right side of the footer (e.g. Cancel + Confirm).
   * Usually buttons with rounded-full.
   */
  footerActions?: ReactNode
  /**
   * Width class for the modal.
   * Use Tailwind max-w classes like 'sm:max-w-md', 'sm:max-w-lg', 'sm:max-w-2xl', or 'sm:max-w-4xl'.
   */
  widthClassName?: string
  /**
   * Additional classes for the modal container.
   */
  className?: string
  /**
   * Content wrapper classes.
   */
  contentClassName?: string
  /**
   * Show or hide top-right close button. Defaults to true if title is provided, false otherwise.
   */
  showCloseButton?: boolean
}

/**
 * A reusable, enterprise-grade modal component adhering to DevCore ERP Design Spec.
 * Enforces `rounded-xl` container, semantic tokens, and standardized header/footer actions.
 */
export function AppModal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footerActions,
  widthClassName = "sm:max-w-2xl",
  className,
  contentClassName,
  showCloseButton,
}: IAppModalProps) {
  const { t, locale } = useLocale()
  const hasHeader = Boolean(title)
  const shouldShowClose = showCloseButton ?? true

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className={cn(
          "p-0 overflow-hidden gap-0 bg-background rounded-modal shadow-xl flex flex-col max-h-[90vh] duration-200 border border-border",
          widthClassName,
          className,
        )}
      >
        {hasHeader ? (
          <div className="px-modal-x py-modal-y border-b border-border flex items-start justify-between shrink-0 bg-card">
            <div className="space-y-1 pr-4">
              {typeof title === "string" ? (
                <DialogTitle className="text-lg font-bold tracking-tight text-foreground">
                  {translateUiLabel(title, locale)}
                </DialogTitle>
              ) : (
                <DialogTitle asChild>{title}</DialogTitle>
              )}
              {description &&
                (typeof description === "string" ? (
                  <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
                    {translateUiLabel(description, locale)}
                  </DialogDescription>
                ) : (
                  <DialogDescription asChild>{description}</DialogDescription>
                ))}
            </div>
            {shouldShowClose && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted shrink-0"
                aria-label={t("actions.close")}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ) : (
          <>
            <DialogTitle className="sr-only">{t("dialog.defaultTitle")}</DialogTitle>
            <DialogDescription className="sr-only">
              {t("dialog.defaultDescription")}
            </DialogDescription>
          </>
        )}

        {/* Content area */}
        <div
          className={cn(
            "flex-1 overflow-y-auto",
            hasHeader ? "p-modal-body" : "",
            contentClassName,
          )}
        >
          {children}
        </div>

        {/* Footer actions */}
        {footerActions && (
          <div className="px-modal-x py-modal-y border-t border-border bg-muted/20 flex items-center justify-end gap-3 shrink-0">
            {footerActions}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
