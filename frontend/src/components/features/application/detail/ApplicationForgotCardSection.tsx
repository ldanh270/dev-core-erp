import { useLocale } from "@/hooks/use-locale"
import type { IApplication } from "@/lib/api/application.api"
import { minutesToTime } from "@/lib/utils"

import { ExternalLink, FileCheck2 } from "lucide-react"

/** Props contract for `ApplicationForgotCardSection`. */
export interface IApplicationForgotCardSectionProps {
  application: IApplication
}

/**
 * Formats an optional ISO timestamp into 24-hour `HH:mm` clock notation.
 *
 * @param value - ISO timestamp string or nullish value.
 * @returns Zero-padded `HH:mm` time, or `"—"` when unavailable.
 */
function formatTimestamp(value?: string | null): string {
  if (!value) return "—"
  const date = new Date(value)
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`
}

/**
 * Renders the forgot-card evidence section showing shift schedule, declared
 * check-in/check-out timestamps, and supporting evidence link.
 *
 * @param props - Loaded application containing optional `forgotCardDetail` (`IApplicationForgotCardSectionProps`).
 */
export function ApplicationForgotCardSection({ application }: IApplicationForgotCardSectionProps) {
  const { t } = useLocale()
  const fc = application.forgotCardDetail

  if (!fc) return null

  return (
    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border bg-primary/5 px-6 py-4">
        <FileCheck2 size={15} className="text-primary" />
        <h2 className="text-sm font-semibold uppercase tracking-wider text-primary">
          {t("application:detail.forgotCard.sectionTitle")}
        </h2>
      </div>
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
        {fc.employeeShift?.shift && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground font-medium">
              {t("application:detail.forgotCard.shift")}
            </span>
            <span className="text-sm font-semibold text-foreground">
              {fc.employeeShift.shift.name}
              {" — "}
              {minutesToTime(fc.employeeShift.shift.startTime)}
              {"–"}
              {minutesToTime(fc.employeeShift.shift.endTime)}
            </span>
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {t("application:detail.forgotCard.checkIn")}
          </span>
          <span className="text-sm font-semibold font-mono text-foreground">
            {formatTimestamp(fc.checkInAt)}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {t("application:detail.forgotCard.checkOut")}
          </span>
          <span className="text-sm font-semibold font-mono text-foreground">
            {formatTimestamp(fc.checkOutAt)}
          </span>
        </div>
        {fc.documentUrl && (
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <span className="text-xs text-muted-foreground font-medium">
              {t("application:detail.forgotCard.evidence")}
            </span>
            <a
              href={fc.documentUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              <ExternalLink size={13} />
              {t("application:detail.forgotCard.viewEvidence")}
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
