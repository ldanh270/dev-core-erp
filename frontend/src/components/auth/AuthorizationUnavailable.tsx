import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { ShieldAlert } from "lucide-react"

/** Props accepted by `AuthorizationUnavailable`. */
export interface IAuthorizationUnavailableProps {
  onRetry: () => void
}

/**
 * Blocks protected content without destroying a valid session during transient auth outages.
 *
 * @param props - Retry handler invoked when the user retries permission verification.
 */
export function AuthorizationUnavailable({ onRetry }: IAuthorizationUnavailableProps) {
  const { t } = useLocale()

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-6">
      <section className="w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-6 text-center text-card-foreground">
        <ShieldAlert className="mx-auto h-10 w-10 text-warning" aria-hidden="true" />
        <div className="space-y-2">
          <h1 className="text-xl font-semibold">{t("errors:authUnavailable.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("errors:authUnavailable.description")}</p>
        </div>
        <Button type="button" className="rounded-full" onClick={onRetry}>
          {t("errors:authUnavailable.retry")}
        </Button>
      </section>
    </main>
  )
}
