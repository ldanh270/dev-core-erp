import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IApplication } from "@/lib/api/application.api"

/** Props contract for `ApplicationTimeTableCard`. */
export interface IApplicationTimeTableCardProps {
  application: IApplication
}

/**
 * Formats an optional ISO timestamp into `HH:mm` clock notation for forgot-card tables.
 *
 * @param iso - ISO-8601 timestamp string or nullish value.
 * @returns Zero-padded 24-hour `HH:mm` string, or `"—"` when absent.
 */
function formatClockTime(iso?: string | null): string {
  if (!iso) return "—"
  const date = new Date(iso)
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`
}

/**
 * Renders the type-aware header cells for the application detail breakdown table.
 *
 * @param type - Application category identifier.
 * @param t - Translation helper from `useLocale`.
 * @returns Table header cells tailored to leave, forgot-card, regime, recruitment, or generic dates.
 */
function renderDetailTableHeader(type: string, t: ReturnType<typeof useLocale>["t"]) {
  switch (type) {
    case "forgot_card":
      return (
        <>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.workDate")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.checkIn")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.checkOut")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left w-full">
            {t("application:detail.table.reason")}
          </th>
        </>
      )
    case "regime":
      return (
        <>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.regimeType")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.lateEarlyTime")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left w-full">
            {t("application:detail.table.reason")}
          </th>
        </>
      )
    case "recruitment":
      return (
        <>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.recruitmentPosition")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.quantity")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left w-full">
            {t("application:detail.table.requirements")}
          </th>
        </>
      )
    case "leave":
      return (
        <>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.fromDate")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.toDate")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left w-full">
            {t("application:detail.table.reason")}
          </th>
        </>
      )
    default:
      return (
        <>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.fromDate")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left whitespace-nowrap">
            {t("application:detail.table.toDate")}
          </th>
          <th className="px-4 py-3 font-medium text-muted-foreground text-left w-full">
            {t("application:detail.table.detailsOrReason")}
          </th>
        </>
      )
  }
}

/**
 * Renders the type-aware body cells matching `renderDetailTableHeader`.
 *
 * @param application - Loaded application entity.
 * @param t - Translation helper from `useLocale`.
 * @param dateLocale - BCP 47 locale tag for date formatting.
 * @returns Table cells displaying schedule dates, punch times, regime minutes, or recruitment targets.
 */
function renderDetailTableRow(
  application: IApplication,
  t: ReturnType<typeof useLocale>["t"],
  dateLocale: string,
) {
  switch (application.type) {
    case "forgot_card": {
      const fc = application.forgotCardDetail
      return (
        <>
          <td className="p-4 text-foreground">
            {new Date(application.startDate).toLocaleDateString(dateLocale)}
          </td>
          <td className="p-4 font-mono text-sm text-foreground">
            {fc?.checkInAt ? formatClockTime(fc.checkInAt) : "—"}
          </td>
          <td className="p-4 font-mono text-sm text-foreground">
            {fc?.checkOutAt ? formatClockTime(fc.checkOutAt) : "—"}
          </td>
          <td className="p-4 text-foreground">{application.reason || "-"}</td>
        </>
      )
    }
    case "regime": {
      const regime = application.regimeDetail
      return (
        <>
          <td className="p-4 text-foreground whitespace-nowrap">
            <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary">
              {regime?.regimeCategory?.name || "—"}
            </span>
          </td>
          <td className="p-4 text-foreground whitespace-nowrap">
            {t("application:detail.table.lateEarlySummary", {
              late: regime?.lateMinutes ?? 0,
              early: regime?.earlyMinutes ?? 0,
            })}
          </td>
          <td className="p-4 text-foreground">{application.reason || "-"}</td>
        </>
      )
    }
    case "recruitment": {
      const rec = application.recruitmentDetail
      return (
        <>
          <td className="p-4 text-foreground font-medium">{rec?.positionName || "—"}</td>
          <td className="p-4 text-foreground">{rec?.quantity || 1}</td>
          <td className="p-4 text-foreground line-clamp-2 max-w-50" title={rec?.requirements || ""}>
            {rec?.requirements || "-"}
          </td>
        </>
      )
    }
    default:
      return (
        <>
          <td className="p-4 text-foreground">
            {new Date(application.startDate).toLocaleDateString(dateLocale)}
          </td>
          <td className="p-4 text-foreground">
            {new Date(application.endDate).toLocaleDateString(dateLocale)}
          </td>
          <td className="p-4 text-foreground">{application.reason || "-"}</td>
        </>
      )
  }
}

/**
 * Renders the schedule/request specifics breakdown table card inside `ApplicationDetail`.
 *
 * @param props - Loaded application entity (`IApplicationTimeTableCardProps`).
 */
export function ApplicationTimeTableCard({ application }: IApplicationTimeTableCardProps) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="px-6 py-4 border-b border-border bg-muted/30 flex justify-between items-center">
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          {t("application:detail.timeSectionTitle")}
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/10 border-b border-border text-xs uppercase tracking-wider">
            <tr>{renderDetailTableHeader(application.type, t)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr className="hover:bg-muted/30 transition-colors">
              {renderDetailTableRow(application, t, dateLocale)}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}
