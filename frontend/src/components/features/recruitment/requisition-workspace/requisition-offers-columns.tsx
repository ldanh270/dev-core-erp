import { type IDataTableColumn, StatusPill } from "@/components/common"
import { getOfferStatusLabel, getOfferStatusVariant } from "@/config/entities/recruitment.config"
import type { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/i18n.constants"
import type { IKanbanApplication } from "@/types/recruitment.types"
import { formatCurrency } from "@/utils/formatters"

/** Flattened table row pairing a candidate application with one compensation offer. */
export interface IRequisitionOfferRow {
  application: IKanbanApplication
  offer: NonNullable<IKanbanApplication["offers"]>[number]
}

/**
 * Formats an offered salary amount using VND currency conventions or locale-grouped foreign currency.
 *
 * @param value - Raw numeric or decimal-string salary amount.
 * @param currency - ISO 4217 currency code (e.g. `VND`, `USD`).
 * @param locale - Active UI locale controlling number grouping.
 * @returns Human-readable formatted compensation string.
 */
function formatOfferSalary(
  value: number | string,
  currency: string,
  locale: SupportedLocale,
): string {
  return currency === "VND"
    ? formatCurrency(Number(value))
    : `${Number(value).toLocaleString(locale === SUPPORTED_LOCALES.EN ? "en-US" : "vi-VN")} ${currency}`
}

/**
 * Builds localized `DataTablePage` column definitions for requisition candidate offers.
 *
 * @param t - Translation helper from `useLocale`.
 * @param locale - Active UI locale for currency formatting.
 * @returns Ordered column array rendering candidate, position, salary, and offer status pill.
 */
export function buildRequisitionOfferColumns(
  t: ReturnType<typeof useLocale>["t"],
  locale: SupportedLocale,
): IDataTableColumn<IRequisitionOfferRow>[] {
  return [
    {
      id: "candidate",
      header: t("recruitment:coreDashboard.requisitionDetail.offers.candidateCol"),
      cell: ({ application }) => (
        <div>
          <p className="font-medium">{application.candidate.fullName}</p>
          <p className="text-xs text-muted-foreground">{application.candidate.email}</p>
        </div>
      ),
    },
    {
      id: "position",
      header: t("recruitment:coreDashboard.requisitionDetail.offers.positionCol"),
      cell: ({ application, offer }) => offer.jobTitle ?? application.requisition.title,
    },
    {
      id: "salary",
      header: t("recruitment:coreDashboard.requisitionDetail.offers.salaryCol"),
      className: "font-medium",
      cell: ({ offer }) => formatOfferSalary(offer.offeredSalary, offer.currency, locale),
    },
    {
      id: "status",
      header: t("recruitment:coreDashboard.requisitionDetail.offers.statusCol"),
      cell: ({ offer }) => (
        <StatusPill
          label={getOfferStatusLabel(offer.status)}
          variant={getOfferStatusVariant(offer.status)}
        />
      ),
    },
  ]
}
