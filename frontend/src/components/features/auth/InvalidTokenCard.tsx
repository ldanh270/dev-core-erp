import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { XCircle } from "lucide-react"

/** Props for `InvalidTokenCard`. */
export interface IInvalidTokenCardProps {
  onBackToLogin: () => void
}

/** Presenter component indicating an expired or non-existent password reset link. */
export function InvalidTokenCard({ onBackToLogin }: IInvalidTokenCardProps) {
  const { t } = useLocale()

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="mx-auto w-full max-w-md space-y-6 text-center">
        <div className="flex justify-center">
          <XCircle className="h-20 w-20 text-destructive opacity-80" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">
            {t("auth:resetPassword.invalidTokenTitle")}
          </h1>
          <p className="text-muted-foreground">{t("auth:resetPassword.invalidTokenDescription")}</p>
        </div>
        <Button onClick={onBackToLogin} className="w-full rounded-full">
          {t("auth:resetPassword.backToLogin")}
        </Button>
      </div>
    </div>
  )
}
