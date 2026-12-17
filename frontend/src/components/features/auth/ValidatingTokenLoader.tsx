import { useLocale } from "@/hooks/use-locale"

import { Loader2 } from "lucide-react"

/** Presenter component showing a full-screen spinner during password-reset token verification. */
export function ValidatingTokenLoader() {
  const { t } = useLocale()

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm font-medium text-muted-foreground">
          {t("auth:resetPassword.validatingToken")}
        </p>
      </div>
    </div>
  )
}
